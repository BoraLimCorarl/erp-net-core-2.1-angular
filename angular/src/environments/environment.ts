// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `angular-cli.json`.

export const environment = {
    production: false,
    hmr: false,

    appConfig: 'appconfig.json',
    link: {
        facebookUrl: "https://www.facebook.com/profile.php?id=100083835336674",
        telegramUrl: "https://t.me/corarl_finance",
        youtubeUrl: "https://www.youtube.com",  
    },  
    clientId : "572d23b2csfe40fd8ebf231e9e1de485c",
    fbPixelId : "153718568136745"



};
