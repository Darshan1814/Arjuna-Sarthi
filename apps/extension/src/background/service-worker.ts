/// <reference types="chrome"/>

chrome.runtime.onInstalled.addListener(() => {
  console.log('Arjuna Sarthi extension installed.');
  // Initialize polling alarm for Supabase real-time bridge workaround in MV3
  chrome.alarms.create('pollAlerts', { periodInMinutes: 1 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'pollAlerts') {
    // In a full implementation, this would fetch from Supabase and update badge
    chrome.action.setBadgeText({ text: '1' });
    chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
  }
});

// Setup side panel behavior
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(console.error);
