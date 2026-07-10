import { useState, useEffect } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { getColRef } from '../services/firebase';
import { saveTask } from '../services/tasks.service';

// Utility for date/time strings
const getTStr = () => new Date().toISOString().split('T')[0];

export const useTasks = (user, settings) => {
    const [tasks, setTasks] = useState([]);
    const [informs, setInforms] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(true);

    // Snapshot listeners
    useEffect(() => {
        if (!user) {
            setLoadingTasks(false);
            return;
        }
        setLoadingTasks(true);
        
        const unsubTasks = onSnapshot(getColRef('Tasks'), (snap) => {
            const arr = []; snap.forEach(d => arr.push(d.data())); setTasks(arr);
            setLoadingTasks(false);
        }, (error) => {
            console.error("Tasks snapshot error:", error);
            setLoadingTasks(false);
        });

        const unsubInfs = onSnapshot(getColRef('InformJobs'), (snap) => {
            const arr = []; snap.forEach(d => arr.push(d.data())); setInforms(arr);
        }, console.error);

        return () => { unsubTasks(); unsubInfs(); };
    }, [user]);

    // Overdue logic updater
    useEffect(() => {
        if (!user || tasks.length === 0 || !settings) return;
        const today = getTStr();
        let updates = [];

        const chkOvdTimeAware = (t, rD = today) => { 
            if (!t.endDate || t.status === 'ยกเลิก') return false; 
            if (t.status === 'จบงาน') return (t.completedDate || '') > t.endDate; 
            if (rD > t.endDate) return true;
            if (rD === t.endDate) {
              const now = new Date(), cH = now.getHours(), cM = now.getMinutes();
              const tP = (settings.overdueTime || "17:30").split(":");
              const tH = parseInt(tP[0] || 17), tM = parseInt(tP[1] || 30);
              if (cH > tH || (cH === tH && cM >= tM)) return true;
            }
            return false; 
        };

        tasks.forEach(t => {
            let currentStatus = t.overdueStatus || 'ปกติ';
            let needsUpdate = false;

            if (t.status === 'จบงาน' && !t.workOrderNo && t.completedDate) {
                const diffTime = new Date(today).getTime() - new Date(t.completedDate).getTime();
                const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays > 3 && currentStatus !== 'ออกใบงานช้า') {
                    currentStatus = 'ออกใบงานช้า';
                    needsUpdate = true;
                }
            } 
            else if (t.status !== 'จบงาน' && t.status !== 'ยกเลิก') {
                if (chkOvdTimeAware(t, today) && currentStatus !== 'เกินกำหนด' && currentStatus !== 'ออกใบงานช้า') {
                    currentStatus = 'เกินกำหนด';
                    needsUpdate = true;
                }
            }

            if (needsUpdate) updates.push({ ...t, overdueStatus: currentStatus });
        });

        if (updates.length > 0) {
            updates.forEach(u => saveTask(u, user));
        }
    }, [tasks, user, settings]);

    return { tasks, informs, loadingTasks };
};
