import {firebaseConfig} from './auth-config.js';
import * as backend from './backend.js';
let otpPhone=null;
let sdk,auth,confirmation,verifier;
export const authConfigured=()=>backend.remoteEnabled()||!!firebaseConfig;
async function ready(){
 if(!firebaseConfig)throw new Error('Sign-in is not connected in this preview. No account or OTP has been created.');
 if(window.Capacitor?.isNativePlatform?.())throw new Error('Native Android sign-in must be connected before release. Use the web integration only on a configured web origin.');
 if(!sdk){const [{initializeApp},api]=await Promise.all([import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js')]);sdk=api;auth=api.getAuth(initializeApp(firebaseConfig))}
 return {sdk,auth};
}
export async function socialSignIn(provider){if(backend.remoteEnabled()){if(provider!=='google')throw new Error('Facebook sign-in is coming soon. Use Google or your mobile number.');await backend.googleSignIn();return null}const {sdk,auth}=await ready();const p=provider==='google'?new sdk.GoogleAuthProvider():new sdk.FacebookAuthProvider();const result=await sdk.signInWithPopup(auth,p);return {name:result.user.displayName||'Member',uid:result.user.uid};}
export async function sendPhoneOtp(phone){if(/^\d{10}$/.test(phone))phone='+91'+phone;if(!/^\+[1-9]\d{7,14}$/.test(phone))throw new Error('Enter a mobile number with country code, such as +91 followed by 10 digits.');if(backend.remoteEnabled()){await backend.sendOtp(phone);otpPhone=phone;return}const {sdk,auth}=await ready();verifier?.clear();verifier=new sdk.RecaptchaVerifier(auth,'recaptcha-container',{});confirmation=await sdk.signInWithPhoneNumber(auth,phone,verifier);}
export async function confirmPhoneOtp(code){if(backend.remoteEnabled()){if(!otpPhone)throw new Error('Request a code first.');if(!/^\d{6}$/.test(code))throw new Error('Enter the 6-digit code.');const u=await backend.verifyOtp(otpPhone,code);otpPhone=null;return {name:'Member',uid:u.id}}if(!confirmation)throw new Error('Request a code first.');if(!/^\d{6}$/.test(code))throw new Error('Enter the 6-digit code.');const result=await confirmation.confirm(code);confirmation=null;return {name:result.user.displayName||'Member',uid:result.user.uid};}
let otpEmail=null;
export const emailLoginAvailable=()=>backend.remoteEnabled();
export async function sendEmailCode(email){email=String(email||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))throw new Error('Enter a valid email address.');if(!backend.remoteEnabled())throw new Error('Email sign-in is not connected in this preview.');await backend.sendEmailOtp(email);otpEmail=email;return email}
export async function confirmEmailCode(code){if(!otpEmail)throw new Error('Request a code first.');code=String(code||'').replace(/\s/g,'');if(!/^\d{6,8}$/.test(code))throw new Error('Enter the code from your email.');const u=await backend.verifyEmailOtp(otpEmail,code);otpEmail=null;return {name:'Member',uid:u.id}}
export async function confirmEmailLink(text){const u=await backend.signInFromLink(text);otpEmail=null;return {name:'Member',uid:u.id}}
export async function signOutUser(){if(backend.remoteEnabled()){await backend.signOut();return}if(auth&&sdk)await sdk.signOut(auth);}
