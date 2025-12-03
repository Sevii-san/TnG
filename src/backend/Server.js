const express= require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

let reports = [];
let alerts = [
{ id: 1, type: 'Early Warning' , category: 'Natural', message: 'Flood warning in your area.', notificationType: 'SMS', dismissed: false },
{ id: 2, type: 'Evacuation' , category: 'Man-made', message: 'Explosion reported in downtown. Evacuate immediately', notificationType: 'Push', dismissed: false },
];

const resources = {
    hotlines: {
        Natural: ['Flood: 911', 'Earthquake: Red-Cross 1-800-RED-CROSS'],
        'Mand-made': ['Fire: 911', 'Chemical Spill: Hazmat 1-800-555-1234'],
        'Weather-related': ['Storm Surge: NOAA 1-888-232-0826'],
        'Health emergencies': ['Disease Outbreak: CDC 1-800-CDC-INFO'],
    },
    safetyGuides: {
        Flood: 'Move to the higher groud, avoid walking in floodwater.',
        Earthquake: 'Drop, Cover, and Hold On until the shaking stops.',
        Typhoon: 'Stay indoors, away from windows and glass doors.',
        Landslide: 'Move to higher ground immediately.',
        Wildfire: 'Evacuate immediately if advised by authorities.',
        Fire: 'Use stairs, do not use elevators during a fire evacuation.',
        'Chemical Spill': 'Avoid the area and follow instructions from emergency services.',
        Explosion: 'Seek immediate shelter and avoid windows.',
        Accident: 'Call emergency services and provide first aid if trained.',
        'Terror Threat': 'Follow instructions from law enforcement and stay calm.',
        'Storm Surge': 'Move to higher ground and stay away from the coast.',
        'Heavy Rainfall': 'Avoid flooded areas and do not drive through floodwaters.',
        Heatwave: 'Stay hydrated and avoid strenuous activities during peak heat hours.',
        'Disease Outbreak': 'Follow hygiene practices and stay informed through health authorities.',
        Epidemics: 'Seek medical advice if you exhibit symptoms related to the epidemic.',
    },
    preparationTips: {
        General: 'Prepare on emergency kit with water, food, and medications',
        Natural: 'Have an evacuation plan and know your local shelters.',
        'Man-made': 'Have a family communication plan.',
        'Weather-related': 'Stay informed about weather conditions and warnings.',
        'Health emergencies': 'Keep vaccinations up to date and practice good hygiene.',
    },
    evacuationProcedures: {
        General: 'Follow local authorities instructions and evacuate calmly.',
        Flood: 'Evacuate to higher ground and avoid flood-prone areas.',
        Earthquake: 'Evacuate buildings carefully and avoid damaged structures.',
    },
    shelters: ['Red Cross Shelter - 123 Main St', 'Community Center - 456 Elm St'],
};

app.get('/reports', (req, res) => 
    res.json(reports));
app.post('/reports', (req, res) => {
    const newReport = { id: Date.now(), ...req.body };
    reports.push(newReport);
    res.status(201).json(newReport);
});

app.get('/alerts', (req, res) => 
    res.json(alerts.filter(alert => !alert.dismissed)));
app.put('/alerts/:id/dismiss', (req, res) => {
    const alertId = parseInt(req.params.id);
    alerts = alerts.map(alert => alert.id === alertId ? { ...alert, dismissed: true } : alert);
    res.json({ message: 'Alert dismissed' });
});
app.put('/alerts/:id/all-clear', (req, res) => {
    const alertId = parseInt(req.params.id);
    alerts = alerts.map(alert => alert.id === alertId ? { ...alert, type: 'All-Clear', dismissed:false } : alert);
    res.json({ message: 'Marked as all-clear' });
});

app.get('/resources', (req, res) => 
    res.json(resources));
app.listen(5000, () =>
    console.log('Backend running on port 5000'));