module.exports = {
    apps: [
        {
            name: 'homelab-backend',
            script: './backend/src/server.ts',
            interpreter: 'node',
            interpreter_args: '-r ts-node/register',
            env: {
                NODE_ENV: 'production',
                PORT: 3000,
                FILES_ROOT: '/opt/homelab-os/files'
            }
        },
        {
            name: 'homelab-frontend',
            script: 'npm',
            args: 'run dev -- --host 0.0.0.0',
            env: {
                NODE_ENV: 'production'
            }
        }
    ]
};
