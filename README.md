This branch is the Merging of all branches with the most up to date Jellyfin-web client available.<br/>
Releases ('PatchBundle') are produced from this.<br/>

## Installation

As a prerequisite you need nodejs and npm installed in your system.<br/>
On Ubuntu systems, this can be achieved using a simple command line like _#sudo apt install nodejs_.<br/>

Clone this repository<br/>
_#cd_ into its main directory<br/>
_#npm install_<br/>
_#npm run build:production_ (or development)<br/>
_#sudo mv /usr/share/jellyfin/web /usr/share/jellyfin/web.orig_<br/>
_#sudo cp -rf dist /usr/share/jellyfin/web_<br/>

To test, connect jellyfin with your browser as usual  (SRV IP address:8096 by default).<br/>
Flush your browser's cache if necessary.


## Patch Bundle details

### RelocateAccessSchedule
Relocate the "Access Schedule" settings into the tab 'Access'.<br/>
Patch was proposed as a PR but was refused in its present form.<br/>
https://github.com/jellyfin/jellyfin-web/pull/8718

### AutoLogoutScreenSaver
Introduce a new screensaver that will automatically sign users out and keep their account safe.<br/>
This patch has been proposed in a PR and shall be taken away if merged into the client.<br/>
https://github.com/jellyfin/jellyfin-web/pull/8807

### FixLogoScreenSaver
Fix screensaver 'Logo' appearing behind the header and footer frames and the Video OSD.<br/>
Fix screensaver 'Logo' incorrectly centered.<br/>
Convert Logo and Backdrop screensavers to Typescript.<br/>
This patch has been proposed in a PR and shall be taken away if merged into the client.<br/>
https://github.com/jellyfin/jellyfin-web/pull/8790/

### FixScreenSaverManager
Fix mousewheel and middle/right click events not handled by the screensaver manager.<br/>
Fix keypress events not resetting the screensaver manager internal timer.<br/>
Fix event propagating to the UI when leaving a screensaver.<br/>
This patch has been proposed in a PR and shall be taken away if merged into the client.<br/>
https://github.com/jellyfin/jellyfin-web/pull/8751

### ImproveDisplayModeTV
Remove margins of section Libraries which caused the screen to scroll horizontally when navigating using arrow keys.

### ThemeHalloween
Introduce a new Halloween style theme filled with terror.

### ImproveQuickConnect
Place the QuickConnect page content at the center of its frame. This is consistent with how other pages are rendered.<br/>
This patch has been proposed in a PR and shall be taken away if merged into the client.<br/>
https://github.com/jellyfin/jellyfin-web/pull/8866

### Adjustable Clock
Allow the clock to be disabled from the display settings in TV mode.<br/>
The clock can now display the date of the day.<br/>
Provide several date and time formats that users can select by running the mouse/remote wheel over the clock.

### FixAddMediaToPlaylistsAndCollections
Allow Lg TVs and TV mode to access “Add to Collection” and “Add to Playlist” through the contextual menu available in the detail page.<br/>
Allow Lg TVs and TV mode to access the management menu of playlists and collections list view, thus allowing the removal of items individually.<br/>
Allow TV mode to use the drag handle in list view.

### ShuffleAndPlayAllButtonsForSeriesLibs
Add Shuffle and 'Play All' buttons to the series library browser in Shows and Episodes views.<br/>
This patch has been proposed in a PR and shall be taken away if merged into the client.<br/>
https://github.com/jellyfin/jellyfin-web/pull/8847

### FixSubmitDisplaySettingsOnTV
Prevent corruption of the layout parameters in use and the subsequent break of the web Client after the submission
of the display settings from a TV device.<br/>
This issue has been reported in<br/>
https://github.com/jellyfin/jellyfin-web/issues/8868<br/>
No PR has been made so far.

### AddToggleablePinnedHeader
Allow users to pin the header bar down on TV devices.<br/>
For some brands, such as LG, this greatly improves navigation.

### FixShowPlaybackOsd
When playing a show, wheel events bring back or retain the OSD.<br/>
This is for compatibility with the header clock and allows a smoother experience when switching between formats.

### UpdateUserAvatarInHeader
When a user change his profile image, refresh the avatar in the header to reflect this change.<br/>
This issue has not been reported yet.

### FixLogout
Signing out from a session should always lead to the login page regardless of the multiserver feature.<br/>
This issue has been reported in<br/>
https://github.com/jellyfin/jellyfin-web/issues/8917<br/>
No PR has been made so far.

### AddAboutTab
Replace main tabs labels with icons.<br/>
Add tab 'About' to provide the client release number and notes as well as contact info.

### BetterFavorites
In main tab 'favorites', raise the limit of listed items from 20 to 40.<br/>
For all legacy layouts, add a tab 'favorites' to the series browser.<br/>
For all legacy layouts, add filters and sort options to tab 'favorites' coming along the movies browser.<br/>
In the filters dialog, fix the 'Reset Filters' button grayed out even though there are active filters set.<br/>
For TV layout, reduce width of tabs section in order to avoid the overlapping of right most tabs with the adjustable clock.

### PersistentSettings
Save user settings such as 'theme' into the server and allow them to persist through browser restarts.

### AddBackdropsControl
Add three new header tools to control the flow of backdrops.<br/>
One to step forward/backward.<br/>
Another to raise/lower backdrops contrast.<br/>
A last one to redirect users to the detail page of current backdrop.
