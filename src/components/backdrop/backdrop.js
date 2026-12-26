import isEqual from 'lodash-es/isEqual';
import { ServerConnections } from 'lib/jellyfin-apiclient';
import browser from '../../scripts/browser';
import { playbackManager } from '../playback/playbackmanager';
import dom from '../../utils/dom';
import * as userSettings from '../../scripts/settings/userSettings';

import './backdrop.scss';

function enableAnimation() {
    return !browser.slow;
}

function enableRotation() {
    return !browser.tv;
}

class Backdrop {
    load(url, slot) {
        const img = new Image();
        const self = this;

        img.onload = () => {
            if (self.isDestroyed) {
                return;
            }

            const backdropImage = document.getElementById(`backdropImage${slot}`);
            backdropImage.style.backgroundImage = `url('${url}')`;
            backdropImage.setAttribute('data-url', url);
            backdropImage.classList.add('displayingBackdropImage', 'backdropImageFadeIn');
            self.currentAnimatingElement = backdropImage;

            document.getElementById(`backdropImage${1 - slot}`)?.classList.remove('displayingBackdropImage');

            if (!enableAnimation()) {
                internalBackdrop(true);
                return;
            }

            const onAnimationComplete = () => {
                dom.removeEventListener(backdropImage, dom.whichAnimationEvent(), onAnimationComplete, {
                    once: true
                });
                if (backdropImage === self.currentAnimatingElement) {
                    self.currentAnimatingElement = null;
                }

                backdropImage?.classList.remove('backdropImageFadeIn');
            };

            dom.addEventListener(backdropImage, dom.whichAnimationEvent(), onAnimationComplete, {
                once: true
            });

            internalBackdrop(true);
        };

        img.src = url;
    }

    cancelAnimation() {
        const elem = this.currentAnimatingElement;
        if (elem) {
            elem.classList.remove('backdropImageFadeIn');
            this.currentAnimatingElement = null;
        }
    }

    destroy() {
        this.isDestroyed = true;
        this.cancelAnimation();
    }
}

let backdropContainer;
function getBackdropContainer() {
    if (!backdropContainer) {
        backdropContainer = document.querySelector('.backdropContainer');
    }

    if (!backdropContainer) {
        backdropContainer = document.createElement('div');
        backdropContainer.classList.add('backdropContainer');
        document.body.insertBefore(backdropContainer, document.body.firstChild);
    }

    return backdropContainer;
}

export function clearBackdrop(clearAll) {
    clearRotation();

    if (currentLoadingBackdrop) {
        currentLoadingBackdrop.destroy();
        currentLoadingBackdrop = null;
    }

    // Remove backdrop images from each slot element
    document.querySelectorAll('.backdropImage').forEach(elem => {
        elem.classList.remove('displayingBackdropImage', 'backdropImageFadeIn');
        elem.style.backgroundImage = 'none';
        elem.removeAttribute('data-url');
    });

    if (clearAll) {
        hasExternalBackdrop = false;
    }

    internalBackdrop(false);
}

let backgroundContainer;
function getBackgroundContainer() {
    if (!backgroundContainer) {
        backgroundContainer = document.querySelector('.backgroundContainer');
    }
    return backgroundContainer;
}

function setBackgroundContainerBackgroundEnabled() {
    if (hasInternalBackdrop || hasExternalBackdrop) {
        getBackgroundContainer().classList.add('withBackdrop');
    } else {
        getBackgroundContainer().classList.remove('withBackdrop');
    }
}

let hasInternalBackdrop;
function internalBackdrop(isEnabled) {
    hasInternalBackdrop = isEnabled;
    setBackgroundContainerBackgroundEnabled();
}

let hasExternalBackdrop;
export function externalBackdrop(isEnabled) {
    hasExternalBackdrop = isEnabled;
    setBackgroundContainerBackgroundEnabled();
}

let currentLoadingBackdrop;
let currentBackdropSlot = 0;
function setBackdropImage(url) {
    const elem = getBackdropContainer();
    const existingBackdropImage = elem.querySelector('.displayingBackdropImage');
    // If the current backdrop image is the same as the new one, do nothing
    if (existingBackdropImage && existingBackdropImage.getAttribute('data-url') === url) {
        return;
    }

    const instance = new Backdrop();
    instance.load(url, currentBackdropSlot);
    currentLoadingBackdrop = instance;
    currentBackdropSlot = 1 - currentBackdropSlot;
}

function getItemImageUrls(item, imageOptions) {
    imageOptions = imageOptions || {};

    const apiClient = ServerConnections.getApiClient(item.ServerId);
    if (item.BackdropImageTags && item.BackdropImageTags.length > 0) {
        return item.BackdropImageTags.map((imgTag, index) => {
            return apiClient.getScaledImageUrl(item.BackdropItemId || item.Id, Object.assign(imageOptions, {
                type: 'Backdrop',
                tag: imgTag,
                maxWidth: dom.getScreenWidth(),
                index: index
            }));
        });
    }

    if (item.ParentBackdropItemId && item.ParentBackdropImageTags?.length) {
        return item.ParentBackdropImageTags.map((imgTag, index) => {
            return apiClient.getScaledImageUrl(item.ParentBackdropItemId, Object.assign(imageOptions, {
                type: 'Backdrop',
                tag: imgTag,
                maxWidth: dom.getScreenWidth(),
                index: index
            }));
        });
    }

    return [];
}

function getImageUrls(items, imageOptions) {
    const list = [];
    const onImg = img => {
        list.push(img);
    };

    for (let i = 0, length = items.length; i < length; i++) {
        const itemImages = getItemImageUrls(items[i], imageOptions);
        itemImages.forEach(onImg);
    }

    return list;
}

function enabled() {
    return userSettings.enableBackdrops();
}

let rotationInterval;
let currentRotatingImages = [];
let currentRotationIndex = -1;
export function setBackdrops(items, imageOptions, isEnabled = false) {
    if (isEnabled || enabled()) {
        const images = getImageUrls(items, imageOptions);

        if (images.length) {
            setBackdropImages(images);
        } else {
            clearBackdrop();
        }
    }
}

export function setBackdropImages(images) {
    if (isEqual(images, currentRotatingImages)) {
        return;
    }

    clearRotation();

    currentRotatingImages = images;
    currentRotationIndex = -1;

    if (images.length > 1 && enableRotation()) {
        rotationInterval = setInterval(onRotationInterval, 10000);
    }

    onRotationInterval();
}


function clearRotation() {
    const interval = rotationInterval;
    if (interval) {
        clearInterval(interval);
    }

    rotationInterval = null;
    currentRotatingImages = [];
    currentRotationIndex = -1;
}

export function setBackdrop(url, imageOptions) {
    if (url && typeof url !== 'string') {
        url = getImageUrls([url], imageOptions)[0];
    }

    if (url) {
        clearRotation();
        setBackdropImage(url);
    } else {
        clearBackdrop();
    }
}

var _onPause = false;
export function showBackdropWidget(_item_url) {
	const _bdw =  document.querySelector('#backdropWidget');
	const _bdc =  document.querySelector('#backdropControlButton');
	const _bdi =  document.querySelector('#backdropInfoButton');
	const _bdco =  document.querySelector('#backdropContrast');
	
	// Refresh play/pause button, hide if 'delay' set to 0.
	pauseBackdrop(_onPause);
	
	if (!_bdw || !_bdc || !_bdi || !_bdco)
		return;
	
	const toolbox = userSettings.enableBackdropWidget();
	switch(toolbox) {
		case 0:
			_bdw.classList.add('hide');
			_bdc.classList.add('hide');
			_bdi.classList.add('hide');
			_bdco.classList.add('hide');
			break;
		
		case 7:
			_bdi.classList.remove('hide');
			_bdc.classList.remove('hide');
			_bdw.classList.remove('hide');
			_bdco.classList.remove('hide');
			break;
			
		default:
			if (toolbox & 1)
				_bdi.classList.remove('hide');
			else
				_bdi.classList.add('hide');
			if (toolbox & 2)
				_bdc.classList.remove('hide');
			else
				_bdc.classList.add('hide');
			if (toolbox & 4)
				_bdco.classList.remove('hide');
			else
				_bdco.classList.add('hide');
			
			if (toolbox)
				_bdw.classList.remove('hide');
			break;
	}
	if (_item_url)
		_bdi.href = _item_url;
	else
		_bdi.classList.add('hide');
	
	if (!_bdco.classList.contains('hide'))
		setBackdropContrast();
}

export function hideBackdropWidget() {
	const _bdw =  document.querySelector('#backdropWidget');
	const _bdc =  document.querySelector('#backdropControlButton');
	const _bdi =  document.querySelector('#backdropInfoButton');
	const _bdco =  document.querySelector('#backdropContrast');
	
	if (!_bdw || !_bdc || !_bdi || !_bdco)
		return;
	_bdw.classList.add('hide');
	_bdc.classList.add('hide');
	_bdi.classList.add('hide');
	_bdco.classList.add('hide');
}

function onRotationInterval(x) {
	if (playbackManager.isPlayingLocally(['Video'])) {
		return;
	}

	let i = _currentRotationIndex + (x !== undefined? x:1);
	switch(userSettings.enableBackdrops()) {
		case 'Theme':
			if (i < 0)
				i = 4 - (-i % 4);
			else
				i = i % 4;
			_currentRotationIndex = i;
			setBackdropThemeImage('alt' + ( i + 1));
			showBackdropWidget();
			break;
		
		default:
			if (i < 0)
				i = _currentRotatingImages.list.length - (-i % _currentRotatingImages.list.length);
			else
				i = i % _currentRotatingImages.list.length;
			_currentRotationIndex = i;
			setBackdropImage(_currentRotatingImages.list[i]);
			showBackdropWidget(_currentRotatingImages.details[i]);
	}
}

export function showNextBackdrop() {
	const _delay = userSettings.slideshowInterval();
	if (_delay && !_onPause) {
		clearInterval(_rotationInterval);
		_rotationInterval = null;
	}
	onRotationInterval(+1);
	if (_delay && !_onPause)
		_rotationInterval = setInterval(onRotationInterval, _delay * 1000);
}

export function showPrevBackdrop() {
	const _delay = userSettings.slideshowInterval();
	if (_delay && !_onPause) {
		clearInterval(_rotationInterval);
		_rotationInterval = null;
	}
	onRotationInterval(-1);
	if (_delay && !_onPause)
		_rotationInterval = setInterval(onRotationInterval, _delay * 1000);
}

export function setBackdropContrast(val) {
	if (val === undefined)
		val = document.querySelector('#backdropContrastSlider').value;
	const _bc = document.querySelector('.backdropContainer');
	if (val === undefined || _bc === undefined)
		return;
	val = parseFloat(val/10);
	if (val !== isNaN) {
		_bc.style.opacity = val;
		appSettings.set('opacity', val);
	}
}
	
export function pauseBackdrop(x) {
	const _bpp = document.querySelector('#backdropPlayPauseButton');
	const _bpa = document.querySelector('#backdropRotationPause');
	const _bpl = document.querySelector('#backdropRotationPlay');
	const _bdc = document.querySelector('#backdropControlButton');

	if (!_bpp || !_bpa || !_bpl || !_bdc)
		return;
	
	const _delay = userSettings.slideshowInterval();
	if (!_delay) {
		_bpp.classList.add('hide');
		return;
	}
	
	_bpp.classList.remove('hide');
	
	if (x === undefined) {
		if (_onPause === false) {
			_onPause = true;
			toast(globalize.translate('RotationOnPause'));
			_bpa.classList.add('hide');
			_bpl.classList.remove('hide');
			clearInterval(_rotationInterval);
			_rotationInterval = null;
		} else {
			_onPause = false;
			toast(globalize.translate('RotationResume'));
			_bpl.classList.add('hide');
			_bpa.classList.remove('hide');
			_rotationInterval = setInterval(onRotationInterval, _delay * 1000);
			onRotationInterval(+1);
		}
	} else { 
		x = (x === true);
		_onPause = x;
		switch(x) {
			case true:
				_bpa.classList.add('hide');
				_bpl.classList.remove('hide');
				break;
			case false:
				_bpl.classList.add('hide');
				_bpa.classList.remove('hide');
				break;
		}
	}
}
	
/**
 * @enum TransparencyLevel
 */
export const TRANSPARENCY_LEVEL = {
    Full: 'full',
    Backdrop: 'backdrop',
    None: 'none'
};

/**
 * Sets the backdrop, background, and document transparency
 * @param {TransparencyLevel} level The level of transparency
 */
export function setBackdropTransparency(level) {
    const backdropElem = getBackdropContainer();
    const backgroundElem = getBackgroundContainer();

    if (level === TRANSPARENCY_LEVEL.Full || level === 2) {
        clearBackdrop(true);
        document.documentElement.classList.add('transparentDocument');
        backgroundElem.classList.add('backgroundContainer-transparent');
        backdropElem.classList.add('hide');
    } else if (level === TRANSPARENCY_LEVEL.Backdrop || level === 1) {
        externalBackdrop(true);
        document.documentElement.classList.add('transparentDocument');
        backgroundElem.classList.add('backgroundContainer-transparent');
        backdropElem.classList.add('hide');
    } else {
        externalBackdrop(false);
        document.documentElement.classList.remove('transparentDocument');
        backgroundElem.classList.remove('backgroundContainer-transparent');
        backdropElem.classList.remove('hide');
    }
}

