
const fs = require('fs');
const https = require('https');

const url = 'https://api.github.com/repos/community-scripts/ProxmoxVE/contents/ct';
const options = {
    headers: {
        'User-Agent': 'Mozilla/5.0'
    }
};

https.get(url, options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const files = JSON.parse(data);
        const apps = files
            .filter(f => f.name.endsWith('.sh') && f.type === 'file')
            .map(f => {
                const id = f.name.replace('.sh', '');
                const name = id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ');
                // Construct the download URL from the raw content
                const scriptUrl = `https://raw.githubusercontent.com/community-scripts/ProxmoxVE/main/ct/${f.name}`;

                return {
                    id: `community-${id}`,
                    name: name,
                    description: `Community script for ${name}. (Requires running in Proxmox Shell)`,
                    category: 'Community',
                    icon: 'https://community-scripts.github.io/ProxmoxVE/logowhite.png', // Generic logo
                    deploymentType: 'lxc', // Default to LXC as these are in ct/
                    installScript: `bash -c "$(wget -qLO - ${scriptUrl})"`,
                    isCommunity: true,
                    scriptUrl: scriptUrl,
                    longDescription: `Community script for ${name}. (Requires running in Proxmox Shell)`,
                    defaultPort: 0,
                    status: 'available',
                    version: 'latest',
                    tags: ['community'],
                    author: 'Community'
                };
            });

        const content = `import { AppStoreApp } from './appStoreData';

export const COMMUNITY_APPS: AppStoreApp[] = ${JSON.stringify(apps, null, 2)};
`;

        fs.writeFileSync('c:\\Users\\user\\Documents\\homela os\\frontend\\src\\data\\communityApps.ts', content);
        console.log(`Generated ${apps.length} community apps.`);
    });
}).on('error', (err) => {
    console.error('Error:', err);
});
