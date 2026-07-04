import type { LucideIcon } from 'lucide-react';
import {
  Activity, CloudRain, Building2, Users, Cpu, PackageOpen,
  Brain, MapPin, Radio, HeartPulse, ShieldPlus,
  FileText, BarChart3, Sparkles, Languages, Waves, Flame,
  Mountain, Stethoscope, Wind, Siren,
} from 'lucide-react';

export type Severity = 'Critical' | 'High' | 'Moderate' | 'Low';

export interface EmergencyIncident {
  id: string;
  type: string;
  icon: LucideIcon;
  severity: Severity;
  location: string;
  coords: [number, number];
  time: string;
  status: string;
  color: string;
  affected: number;
}

export const emergencies: EmergencyIncident[] = [
  { id: 'EM-4821', type: 'Flood', icon: Waves, severity: 'Critical', location: 'Chennai, IN', coords: [13.08, 80.27], time: '12s ago', status: 'AI Routing Rescue', color: '#3B82F6', affected: 12400 },
  { id: 'EM-4822', type: 'Earthquake', icon: Activity, severity: 'High', location: 'Kathmandu, NP', coords: [27.71, 85.32], time: '1m ago', status: 'Assessing Damage', color: '#F59E0B', affected: 3200 },
  { id: 'EM-4823', type: 'Wildfire', icon: Flame, severity: 'Critical', location: 'Los Angeles, US', coords: [34.05, -118.24], time: '34s ago', status: 'Deploying Units', color: '#EF4444', affected: 8700 },
  { id: 'EM-4824', type: 'Cyclone', icon: Wind, severity: 'High', location: 'Manila, PH', coords: [14.59, 120.97], time: '2m ago', status: 'Evacuation Active', color: '#06B6D4', affected: 21500 },
  { id: 'EM-4825', type: 'Medical', icon: Stethoscope, severity: 'Moderate', location: 'Lagos, NG', coords: [6.52, 3.37], time: '3m ago', status: 'Ambulance Dispatched', color: '#10B981', affected: 180 },
  { id: 'EM-4826', type: 'Landslide', icon: Mountain, severity: 'High', location: 'Quito, EC', coords: [-0.18, -78.46], time: '4m ago', status: 'Stabilizing Slope', color: '#F59E0B', affected: 940 },
];

export interface Agent {
  id: string;
  name: string;
  role: string;
  icon: LucideIcon;
  color: string;
  orbit: number;
  speed: number;
  phase: number;
}

export const agents: Agent[] = [
  { id: 'planning', name: 'Planning Agent', role: 'Central Orchestrator', icon: Brain, color: '#3B82F6', orbit: 0, speed: 0, phase: 0 },
  { id: 'intel', name: 'Incident Intelligence', role: 'Damage Assessment', icon: Siren, color: '#EF4444', orbit: 3.2, speed: 0.18, phase: 0 },
  { id: 'weather', name: 'Weather Agent', role: 'Forecast & Storm Track', icon: CloudRain, color: '#06B6D4', orbit: 4.4, speed: 0.14, phase: 1.2 },
  { id: 'shelter', name: 'Shelter Agent', role: 'Capacity & Routing', icon: Building2, color: '#10B981', orbit: 5.4, speed: 0.22, phase: 2.4 },
  { id: 'hospital', name: 'Hospital Agent', role: 'Bed & Triage', icon: HeartPulse, color: '#F59E0B', orbit: 6.2, speed: 0.16, phase: 3.6 },
  { id: 'resource', name: 'Resource Allocation', role: 'Supply Logistics', icon: PackageOpen, color: '#3B82F6', orbit: 7.0, speed: 0.20, phase: 4.8 },
  { id: 'volunteer', name: 'Volunteer Coordination', role: 'Field Teams', icon: Users, color: '#06B6D4', orbit: 7.8, speed: 0.12, phase: 6.0 },
  { id: 'decision', name: 'Decision Support', role: 'Policy Engine', icon: ShieldPlus, color: '#EF4444', orbit: 8.6, speed: 0.24, phase: 7.2 },
  { id: 'report', name: 'Report Generation', role: 'Auto Briefings', icon: FileText, color: '#10B981', orbit: 9.4, speed: 0.18, phase: 8.4 },
  { id: 'comms', name: 'Communication Agent', role: 'Citizen Alerts', icon: Radio, color: '#F59E0B', orbit: 10.2, speed: 0.15, phase: 9.6 },
];

export interface Stat {
  label: string;
  value: number;
  suffix: string;
  icon: LucideIcon;
  color: string;
}

export const stats: Stat[] = [
  { label: 'Lives Saved', value: 48230, suffix: '+', icon: HeartPulse, color: '#EF4444' },
  { label: 'Active Incidents', value: 142, suffix: '', icon: Siren, color: '#F59E0B' },
  { label: 'Hospitals Connected', value: 1840, suffix: '', icon: Building2, color: '#3B82F6' },
  { label: 'Shelters Available', value: 920, suffix: '', icon: ShieldPlus, color: '#10B981' },
  { label: 'Volunteers Active', value: 28640, suffix: '', icon: Users, color: '#06B6D4' },
  { label: 'AI Decisions / min', value: 12400, suffix: '', icon: Cpu, color: '#3B82F6' },
  { label: 'Resources Deployed', value: 96400, suffix: '+', icon: PackageOpen, color: '#F59E0B' },
];

export interface Feature {
  title: string;
  desc: string;
  icon: LucideIcon;
  color: string;
  tag: string;
}

export const features: Feature[] = [
  { title: 'AI Emergency Assistant', desc: 'Conversational AI that triages citizen reports, recommends actions, and dispatches resources in seconds.', icon: Sparkles, color: '#3B82F6', tag: 'Conversational' },
  { title: 'Digital Twin Dashboard', desc: 'Live 3D replica of your city with buildings, roads, utilities, and population density for scenario simulation.', icon: Cpu, color: '#06B6D4', tag: '3D Simulation' },
  { title: 'Live Disaster Map', desc: 'Real-time incident overlay with severity heatmaps, weather layers, and resource positioning.', icon: MapPin, color: '#EF4444', tag: 'Real-time' },
  { title: 'Resource Allocation', desc: 'AI optimizes distribution of food, water, medical supplies, and rescue units across affected zones.', icon: PackageOpen, color: '#F59E0B', tag: 'Optimization' },
  { title: 'Hospital Coordination', desc: 'Live bed availability, triage status, and patient routing to nearest capable facility.', icon: HeartPulse, color: '#10B981', tag: 'Triage' },
  { title: 'Volunteer Management', desc: 'Recruit, verify, dispatch, and track field volunteers with skill-matched assignments.', icon: Users, color: '#06B6D4', tag: 'Field Ops' },
  { title: 'AI Reports', desc: 'Auto-generated situation reports, after-action reviews, and regulatory filings in one click.', icon: FileText, color: '#3B82F6', tag: 'Automated' },
  { title: 'Analytics', desc: 'Predictive risk scoring, response time analytics, and outcome benchmarking across regions.', icon: BarChart3, color: '#F59E0B', tag: 'Insights' },
  { title: 'Predictive Risk Analysis', desc: 'ML models forecast flood zones, fire spread, and structural risk before disaster strikes.', icon: Activity, color: '#EF4444', tag: 'Forecasting' },
  { title: 'Multilingual AI', desc: 'Voice and text support across 40+ languages for citizen communication and field coordination.', icon: Languages, color: '#10B981', tag: '40+ Languages' },
];

export interface WorkflowStep {
  step: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  color: string;
}

export const workflow: WorkflowStep[] = [
  { step: '01', title: 'Citizen Reports Emergency', desc: 'Citizen sends voice, text, or photo report via app, web, or hotline.', icon: Radio, color: '#3B82F6' },
  { step: '02', title: 'Incident Intelligence Agent', desc: 'Validates report, classifies severity, and geo-locates the incident.', icon: Siren, color: '#EF4444' },
  { step: '03', title: 'Planning Agent', desc: 'Orchestrates the response, assigning tasks to specialized agents.', icon: Brain, color: '#3B82F6' },
  { step: '04', title: 'Weather Agent', desc: 'Pulls live forecasts to anticipate escalation and secondary hazards.', icon: CloudRain, color: '#06B6D4' },
  { step: '05', title: 'Hospital Agent', desc: 'Checks bed capacity, ICU availability, and routes critical patients.', icon: HeartPulse, color: '#F59E0B' },
  { step: '06', title: 'Shelter Agent', desc: 'Identifies nearest shelters with capacity and routes evacuees.', icon: Building2, color: '#10B981' },
  { step: '07', title: 'Resource Allocation Agent', desc: 'Optimizes dispatch of food, water, medical, and rescue units.', icon: PackageOpen, color: '#3B82F6' },
  { step: '08', title: 'Volunteer Coordination Agent', desc: 'Mobilizes verified field volunteers with skill-matched tasks.', icon: Users, color: '#06B6D4' },
  { step: '09', title: 'Decision Support Agent', desc: 'Runs policy simulations and recommends official response actions.', icon: ShieldPlus, color: '#EF4444' },
  { step: '10', title: 'Report Generation Agent', desc: 'Auto-drafts situation reports for agencies and the public.', icon: FileText, color: '#10B981' },
  { step: '11', title: 'Citizen & Government Notification', desc: 'Multilingual alerts sent to citizens, agencies, and NGOs.', icon: Radio, color: '#F59E0B' },
];

export interface Testimonial {
  name: string;
  role: string;
  org: string;
  quote: string;
  avatar: string;
  color: string;
}

export const testimonials: Testimonial[] = [
  {
    name: 'Dr. Amara Singh',
    role: 'Director of Emergency Services',
    org: 'National Disaster Management Authority',
    quote: 'LifeLink AI cut our average response time by 63%. The multi-agent coordination is unlike anything we have deployed before.',
    avatar: 'https://images.pexels.com/photos/5212317/pexels-photo-5212317.jpeg?auto=compress&cs=tinysrgb&w=200',
    color: '#3B82F6',
  },
  {
    name: 'Marcus Chen',
    role: 'Chief Resilience Officer',
    org: 'Coastal Metro Government',
    quote: 'The digital twin let us simulate a category 4 hurricane before it landed. We pre-positioned resources and saved lives.',
    avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=200',
    color: '#06B6D4',
  },
  {
    name: 'Dr. Priya Nair',
    role: 'Hospital Network Coordinator',
    org: 'Regional Health Authority',
    quote: 'Hospital coordination alone transformed our triage. We went from chaos to a single live view of every bed in the network.',
    avatar: 'https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=200',
    color: '#EF4444',
  },
  {
    name: 'Olu Adeyemi',
    role: 'Field Operations Lead',
    org: 'Global Response NGO',
    quote: 'Volunteer coordination is now instant. We verify, dispatch, and track 400+ volunteers from a single screen.',
    avatar: 'https://images.pexels.com/photos/3777943/pexels-photo-3777943.jpeg?auto=compress&cs=tinysrgb&w=200',
    color: '#10B981',
  },
];

export const navLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'Agents', href: '#agents' },
  { label: 'Features', href: '#features' },
  { label: 'Map', href: '#map' },
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'Workflow', href: '#workflow' },
];
