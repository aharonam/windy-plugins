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
    private: true,
};

export default config;
