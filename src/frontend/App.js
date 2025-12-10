import React, { useState, useEffect } from 'react';
// Use the browser build of axios to avoid bundling Node core modules
// Use native fetch instead of axios to avoid Node core polyfill issues
import './App.css';

function App() {
const [activeTab, setActiveTab] = useState('report');
const [reports, setReports] = useState([]);
const [alerts, setAlerts] = useState([]);
const [resources, setResources] = useState({});

const disasterCategories = {
    Natural: ['Flood', 'Earthquake', 'Typhoon', 'Landslide', 'Wildfire'],
    'Man-made': ['Fire', 'Chemical Spill', 'Explosion', 'Accident', 'Terror Threat'],
    'Weather-related': ['Storm Surge', 'Heavy Rainfall', 'Heatwave'],
    'Health emergencies': ['Disease Outbreak', 'Epidemics'],
};

useEffect(() => {
    const fetchData = async () => {
    try {
        const [reportsRes, alertsRes, resourcesRes] = await Promise.all([
        fetch('http://localhost:5000/reports'),
        fetch('http://localhost:5000/alerts'),
        fetch('http://localhost:5000/resources'),
        ]);
        const [reportsData, alertsData, resourcesData] = await Promise.all([
        reportsRes.json(),
        alertsRes.json(),
        resourcesRes.json(),
        ]);
        setReports(reportsData);
        setAlerts(alertsData);
        setResources(resourcesData);
    } catch (error) {
        console.error('Error fetching initial data:', error);
    }
    };
    fetchData();
}, []);

const handleReportSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newReport = {
    category: formData.get('category'),
    type: formData.get('type'),
    location: formData.get('location'),
    description: formData.get('description'),
    };
    try {
    const res = await fetch('http://localhost:5000/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport),
    });
    const created = await res.json();
    setReports([...reports, created]);
    e.target.reset();
    } catch (error) {
    console.error('Error submitting report:', error);
    }
};

const dismissAlert = async (id) => {
    try {
    await fetch(`http://localhost:5000/alerts/${id}/dismiss`, { method: 'PUT' });
    setAlerts(alerts.filter(alert => alert.id !== id));
    } catch (error) {
    console.error('Error dismissing alert:', error);
    }
};

const markAllClear = async (id) => {
        try {
        await fetch(`http://localhost:5000/alerts/${id}/all-clear`, { method: 'PUT' });
        setAlerts(alerts.map(alert => alert.id === id ? { ...alert, type: 'All-Clear' } : alert));
            console.log(`All-clear notification sent for alert ${id}`); // Simulate notification
        } catch (error) {
        console.error('Error marking all-clear:', error);
        }
};

const simulateNotification = (type, message) => {
    if (type === 'SMS') console.log(`SMS Alert: ${message}`);
    else if (type === 'Email') console.log(`Email Alert: ${message}`);
    else if (type === 'Push') console.log(`Push Notification: ${message}`);
};

return (
    <div className="app">
    <header>
        <h1>Disaster Management Dashboard</h1>
    </header>
    <nav>
        <button onClick={() => setActiveTab('report')} className={activeTab === 'report' ? 'active' : ''}>Report</button>
        <button onClick={() => setActiveTab('alerts')} className={activeTab === 'alerts' ? 'active' : ''}>Alerts</button>
        <button onClick={() => setActiveTab('resources')} className={activeTab === 'resources' ? 'active' : ''}>Resources</button>
    </nav>
    <main>
        {activeTab === 'report' && (
        <div>
            <h2>Report a Disaster</h2>
            <form onSubmit={handleReportSubmit}>
            <select name="category" required>
                <option value="">Select Category</option>
                {Object.keys(disasterCategories).map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select name="type" required>
                <option value="">Select Type</option>
                {Object.values(disasterCategories).flat().map(type => <option key={type} value={type}>{type}</option>)}
            </select>
            <input type="text" name="location" placeholder="Location" required />
            <textarea name="description" placeholder="Description" required></textarea>
            <button type="submit">Submit Report</button>
            </form>
            <h3>Recent Reports</h3>
            <ul>
            {reports.map(report => (
                <li key={report.id}>{report.category} - {report.type} in {report.location}: {report.description}</li>
            ))}
            </ul>
        </div>
        )}
        {activeTab === 'alerts' && (
        <div>
            <h2>Real-Time Alerts</h2>
            {alerts.map(alert => (
            <div key={alert.id} className="alert">
                <p><strong>{alert.type} ({alert.notificationType}) - {alert.category}:</strong> {alert.message}</p>
                <button onClick={() => { dismissAlert(alert.id); simulateNotification(alert.notificationType, alert.message); }}>Dismiss</button>
                <button onClick={() => markAllClear(alert.id)}>All-Clear</button>
            </div>
            ))}
            {alerts.length === 0 && <p>No active alerts.</p>}
        </div>
        )}
        {activeTab === 'resources' && (
        <div>
            <h2>Disaster Resources & Safety Information</h2>
            <h3>Emergency Hotlines</h3>
            {Object.entries(resources.hotlines || {}).map(([cat, lines]) => (
            <div key={cat}>
                <h4>{cat}</h4>
                <ul>{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </div>
            ))}
            <h3>Safety Guides</h3>
            <ul>{Object.entries(resources.safetyGuides || {}).map(([type, guide]) => <li key={type}><strong>{type}:</strong> {guide}</li>)}</ul>
            <h3>Preparation Tips</h3>
            <ul>{Object.entries(resources.preparationTips || {}).map(([cat, tip]) => <li key={cat}><strong>{cat}:</strong> {tip}</li>)}</ul>
            <h3>Evacuation Procedures</h3>
            <ul>{Object.entries(resources.evacuationProcedures || {}).map(([cat, proc]) => <li key={cat}><strong>{cat}:</strong> {proc}</li>)}</ul>
            <h3>Resource Centers & Shelters</h3>
            <ul>{(resources.shelters || []).map((shelter, i) => <li key={i}>{shelter}</li>)}</ul>
        </div>
        )}
    </main>
    </div>
);
}

export default App;