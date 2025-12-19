
import { Lead, LeadStage, VehicleType } from './types';

export const BRANCHES = ['NLRD', 'XAPE', 'NLRM', 'NLRA'];
export const VEHICLE_TYPES = [VehicleType.BIKE, VehicleType.AUTO, VehicleType.CAR, VehicleType.NONE];

// Mock leads removed for production deployment. 
// Pipeline will be populated via real Firebase database.
export const MOCK_LEADS: Lead[] = [];
