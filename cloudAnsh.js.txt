'use strict';
// Firebase web configuration is public. Never put service account keys here.
const firebaseConfig={apiKey:'AIzaSyDuPA3XckIbPFDWR5gRdv0YRDar00Daaes',authDomain:'resultora-285d5.firebaseapp.com',projectId:'resultora-285d5',storageBucket:'resultora-285d5.firebasestorage.app',messagingSenderId:'137442468272',appId:'1:137442468272:web:c2b83bfe451a1c8a053675'};
let cloud=null;
try{firebase.initializeApp(firebaseConfig);cloud={auth:firebase.auth(),db:firebase.firestore()};}catch(e){document.getElementById('status').textContent='Firebase could not load. Check your internet connection.';}
