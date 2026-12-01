// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

export const environment = {
  production: false,
  apiBasePath: 'http://localhost:8080/api/',
  firebase: {
    apiKey: "AIzaSyAp2VU2sIFEKmQ33ShIMhOWqiweghXgUKs",
    authDomain: "case-class-generator-1e778.firebaseapp.com",
    databaseURL: "https://case-class-generator-1e778.firebaseio.com",
    projectId: "case-class-generator-1e778",
    storageBucket: "case-class-generator-1e778.appspot.com",
    messagingSenderId: "190471670283",
    appId: "1:190471670283:web:df2dfd71144cd1988a950e",
    measurementId: "G-X86BN08K6H"
  }
};
