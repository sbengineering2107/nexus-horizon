import type { ProjectStatus } from "./calc";

/** A project as stored in content/projects/*.json, plus the figures the pages derive from it. */
export type ProjectImage = { src: { src: string; width: number; height: number; blurDataURL?: string }; alt: string };

export type PriceRow = { label: string; bhk: number; carpetSqft: number; price: number; soldOut: boolean };

export type ProjectRecord = {
  slug: string;
  name: string;
  developer: string;
  area: string;
  address: string;
  geo?: { lat: number; lng: number };
  type: "residential" | "commercial";
  status: ProjectStatus;
  published: boolean;
  sample: boolean;
  partner: boolean;
  summary: string;
  rera: {
    numbers: string[];
    registeredOn?: string;
    originalCompletion: string;
    currentCompletion: string;
    extensions: number;
    unitsTotal?: number;
    unitsBooked?: number;
    complaints?: number;
    litigation?: boolean;
    progressPct?: number;
    progressAsOf?: string;
    checkedOn: string;
  };
  developerPossession?: string;
  prices: {
    asOf: string;
    source: string;
    rows: PriceRow[];
    parking: number;
    otherCharges: number;
    maintenanceDeposit: number;
    maintenancePerMonth?: number;
  };
  building: {
    landAcres: number;
    towers: number;
    floors: string;
    units: number;
    flatsPerFloor?: number;
    liftsPerTower?: number;
    openSpacePct?: number;
  };
  commute?: { recordedOn: string; items: { to: string; minutes: number; mode: "car" | "metro" }[] };
  nearby: { metro?: string; schools: string[]; hospitals: string[] };
  amenities: { group: string; items: string[] }[];
  banks: string[];
  take: {
    strengths: string[];
    watch: string[];
    bestFor: string;
    notFor: string;
    delayRisk: "low" | "medium" | "high";
    delayRiskNote: string;
    by: string;
    reviewedOn: string;
  };
  siteVisitOn?: string;
  images: ProjectImage[];
  brochure?: string;
  updated: string;
};

export type ProjectView = ProjectRecord & {
  developerName: string;
  areaName: string;
  civicBody: "PMC" | "PCMC" | "PMRDA" | "Mixed";
  priceMin: number;
  priceMax: number;
  /** Lowest and highest ₹ per sq ft of carpet area across flat types. */
  rateMin: number;
  rateMax: number;
  bhks: number[];
  carpetMin: number;
  carpetMax: number;
  /** Months the MahaRERA completion date has moved since registration. */
  slip: number;
  booked: number | null;
  densityPerAcre: number | null;
};

export type DeveloperRecord = {
  slug: string;
  name: string;
  sample: boolean;
  founded?: number;
  website?: string;
  about: string;
  promoterNames: string[];
  pune?: { completed: number; ongoing: number };
  deliveries: { project: string; promised: string; delivered?: string }[];
  ourView?: string;
  updated: string;
};
