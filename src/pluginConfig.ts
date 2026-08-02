import type { ExternalPluginConfig } from '@windy/interfaces';

const config: ExternalPluginConfig = {
    name: 'windy-plugin-epiclight',
    version: '0.1.0',
    icon: '📷',
    title: 'EpicLight',
    description:
        'Photographer-oriented light forecast: Epic Score, golden/blue hour, cloud layers, fog & inversion probability.',
    author: 'EpicLight',
    repository: 'https://github.com/aharonam/windy-plugins',
    desktopUI: 'rhpane',
    mobileUI: 'fullscreen',
    routerPath: '/epiclight/:lat?/:lon?',
    // Required so map clicks are routed to the opened plugin (singleclick.d.ts:
    // "Plugin will get singleclick events ONLY if they are properly configured").
    listenToSingleclick: true,
    // Allows opening the plugin from the map's right-click context menu with a
    // LatLon payload (probe B showed onopen params undefined without it).
    addToContextmenu: true,
    private: true,
};

export default config;
