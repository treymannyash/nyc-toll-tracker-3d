import { create } from 'zustand';
import {
  BucketId,
  OVERVIEW_CAMERA,
  getBucketById,
  EntryPointId,
} from '../data/nycTollData';

export type ViewMode = 'debt' | 'cash';
export type MobileTab = 'map' | 'plumbing';
export type LeftTab = 'follow' | 'cashdebt' | 'track' | 'global' | 'bill';

export interface CameraTarget {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch: number;
  bearing: number;
  ts: number;
}

interface TollState {
  selectedBucketId: BucketId | null;
  hoveredBucketId: BucketId | null;
  viewMode: ViewMode;
  peerIndex: number;
  showReachRing: boolean;
  selectedYear: number;
  pulseCount: number;
  lastPulseAt: number;
  receiptOpen: boolean;
  riskStripOpen: boolean;
  mobileTab: MobileTab;
  leftTab: LeftTab;
  cameraCommand: CameraTarget | null;
  selectedEntryPoint: EntryPointId;
  entryPulse: { entry: EntryPointId; ts: number } | null;

  selectBucket: (id: BucketId | null, flyTo?: boolean) => void;
  setHoveredBucket: (id: BucketId | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setPeerIndex: (index: number) => void;
  setShowReachRing: (show: boolean) => void;
  setSelectedYear: (year: number) => void;
  triggerTollPulse: () => void;
  setReceiptOpen: (open: boolean) => void;
  setRiskStripOpen: (open: boolean) => void;
  setMobileTab: (tab: MobileTab) => void;
  setLeftTab: (tab: LeftTab) => void;
  flyToCamera: (cam: Omit<CameraTarget, 'ts'>) => void;
  resetCamera: () => void;
  setEntryPoint: (id: EntryPointId, pulse?: boolean) => void;
}

export const useTollStore = create<TollState>((set) => ({
  selectedBucketId: null,
  hoveredBucketId: null,
  viewMode: 'debt',
  peerIndex: 3, // Default to Grand Paris Express (28.3 mi vs NYC 3.5 mi) for immediate impact
  showReachRing: false,
  selectedYear: 2026, // Start on current 2026 YTD actuals
  pulseCount: 0,
  lastPulseAt: 0,
  receiptOpen: false,
  riskStripOpen: false,
  mobileTab: 'plumbing',
  leftTab: 'follow',
  cameraCommand: null,
  selectedEntryPoint: 'cordon',
  entryPulse: null,

  setEntryPoint: (id, pulse = true) =>
    set((state) => ({
      selectedEntryPoint: id,
      entryPulse: pulse ? { entry: id, ts: Date.now() } : state.entryPulse,
    })),


  selectBucket: (id, flyTo = true) =>
    set((state) => {
      const bucket = getBucketById(id);
      return {
        selectedBucketId: id,
        receiptOpen: id !== null,
        cameraCommand:
          flyTo && bucket
            ? { ...bucket.camera, ts: Date.now() }
            : state.cameraCommand,
      };
    }),

  setHoveredBucket: (id) => set({ hoveredBucketId: id }),

  setViewMode: (mode) => set({ viewMode: mode }),

  setPeerIndex: (index) =>
    set({
      peerIndex: index,
      showReachRing: true,
    }),

  setShowReachRing: (show) => set({ showReachRing: show }),

  setSelectedYear: (year) => set({ selectedYear: year }),

  triggerTollPulse: () =>
    set((state) => ({
      pulseCount: state.pulseCount + 1,
      lastPulseAt: Date.now(),
    })),

  setReceiptOpen: (open) =>
    set((state) => ({
      receiptOpen: open,
      selectedBucketId: open ? state.selectedBucketId : null,
    })),

  setRiskStripOpen: (open) => set({ riskStripOpen: open }),

  setMobileTab: (tab) => set({ mobileTab: tab }),

  // Left-pane tab also drives the 3D map: reach ring shows only on Global Cost Check,
  // and leaving Cash vs. Debt returns the map to the Debt view.
  setLeftTab: (tab) =>
    set((state) => ({
      leftTab: tab,
      showReachRing: tab === 'global',
      viewMode: tab === 'cashdebt' ? state.viewMode : 'debt',
    })),

  flyToCamera: (cam) => set({ cameraCommand: { ...cam, ts: Date.now() } }),

  resetCamera: () =>
    set({
      selectedBucketId: null,
      receiptOpen: false,
      cameraCommand: { ...OVERVIEW_CAMERA, ts: Date.now() },
    }),
}));
