import { setDoc } from 'firebase/firestore';
import { getDocRef, API_URL } from './firebase';

export const saveSettings = async (settingsData, user) => {
    if (!user) return;
    try {
        await setDoc(getDocRef('Settings', 'main'), settingsData);
        // Sync with Google Apps Script
        fetch(API_URL, {
            method: "POST", mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ type: 'settings', data: settingsData })
        }).catch(() => {});
    } catch (e) {
        console.error("Error saving settings:", e);
    }
};
