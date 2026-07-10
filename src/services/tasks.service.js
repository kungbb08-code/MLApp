import { setDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { getDocRef, getColRef, API_URL } from './firebase';

export const saveTask = async (taskData, user) => {
    if (!user) return;
    try {
        await setDoc(getDocRef('Tasks', taskData.id), taskData);
        // Sync with Google Apps Script
        fetch(API_URL, {
            method: "POST", mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ type: 'task', data: taskData })
        }).catch(() => {});
    } catch (e) {
        console.error("Error saving task:", e);
    }
};

export const saveInformJob = async (informData, user) => {
    if (!user) return;
    try {
        await setDoc(getDocRef('InformJobs', informData.id), informData);
        // Sync with Google Apps Script
        fetch(API_URL, {
            method: "POST", mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ type: 'informJob', data: informData })
        }).catch(() => {});
    } catch (e) {
        console.error("Error saving inform job:", e);
    }
};

export const clearAllData = async (user) => {
    if (!user) return;
    try {
        const tasksSnap = await getDocs(getColRef('Tasks'));
        const infSnap = await getDocs(getColRef('InformJobs'));
        const promises = [];
        tasksSnap.forEach(d => promises.push(deleteDoc(d.ref)));
        infSnap.forEach(d => promises.push(deleteDoc(d.ref)));
        await Promise.all(promises);
        
        fetch(API_URL, { 
            method: "POST", mode: "no-cors", 
            headers: { "Content-Type": "text/plain;charset=utf-8" }, 
            body: JSON.stringify({ type: 'clearData', data: {} }) 
        }).catch(()=>{});
        return true;
    } catch(e) {
        throw e;
    }
};

export const triggerSystemAction = async (actionType) => {
    try {
        await fetch(API_URL, {
            method: "POST", mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ type: actionType, data: {} })
        });
        return true;
    } catch (e) {
        console.error("Error triggering system action:", e);
        throw e;
    }
};
