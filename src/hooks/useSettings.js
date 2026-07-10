import { useState, useEffect } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { getDocRef } from '../services/firebase';

export const useSettings = (user) => {
    const [settings, setSettings] = useState({ 
        areas: [], projects: [], jobTypes: [], locations: [], emails: [], slas: [], 
        overdueTime: '17:30', lateWorkOrderHours: 24 
    });
    const [loadingSettings, setLoadingSettings] = useState(true);

    useEffect(() => {
        if (!user) return;
        setLoadingSettings(true);
        
        const unsubSets = onSnapshot(getDocRef('Settings', 'main'), (doc) => {
            if (doc.exists()) {
                const d = doc.data();
                setSettings({
                    areas: d.areas || [],
                    projects: d.projects || [],
                    jobTypes: d.jobTypes || [],
                    locations: d.locations || [],
                    emails: d.emails || [],
                    slas: d.slas || [],
                    overdueTime: d.overdueTime || '17:30',
                    lateWorkOrderHours: d.lateWorkOrderHours || 24
                });
            }
            setLoadingSettings(false);
        }, console.error);

        return () => unsubSets();
    }, [user]);

    return { settings, loadingSettings };
};
