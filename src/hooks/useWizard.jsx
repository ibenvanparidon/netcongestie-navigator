import { createContext, useContext, useReducer, useCallback } from 'react';

// ─── Initiële state ───────────────────────────────────────────────────────────
// Gefragmenteerde rapportgeneratie via 4 opeenvolgende calls (elk < 26s Netlify timeout):
// 1. preview     : Samenvatting + Top 3 Directe Acties
// 2. technisch   : Sector-specifieke Optimalisatie + Technische Aanbevelingen + Impact van Inactiviteit
// 3. financieel  : ROI berekening + Roadmap Subsidie-aanvraag + Marktontwikkelingen
// 4. strategisch : Conceptbrief Netbeheerder + Energiecontract advies + Routekaart
const SECTIONS = ['preview', 'technisch', 'financieel', 'strategisch'];

const initialState = {
  currentStep: 0,
  totalSteps: 7,
  isSubmitting: false,
  isComplete: false,
  report: null,
  reportId: null,
  error: null,
  // Per-sectie status: 'idle' | 'loading' | 'done' | 'error'
  sectionStatus: {
    preview: 'idle',
    technisch: 'idle',
    financieel: 'idle',
    strategisch: 'idle',
  },
  // Partial content per sectie, wordt gemerged in `report`
  sectionContent: {
    preview: '',
    technisch: '',
    financieel: '',
    strategisch: '',
  },
  data: {
    bedrijfstype: '',
    problemen: [],
    aansluiting: '',
    provincie: '',
    installaties: [],
    verbruikspatroon: '',
    urgentie: '',
    budget: '',
    naam: '',
    email: '',
    bedrijfsnaam: '',
    nieuwsbrief: false,
  },
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function wizardReducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        data: { ...state.data, [action.field]: action.value },
      };

    case 'TOGGLE_ARRAY_ITEM': {
      const current = state.data[action.field] || [];
      const exists = current.includes(action.value);
      return {
        ...state,
        data: {
          ...state.data,
          [action.field]: exists
            ? current.filter((v) => v !== action.value)
            : [...current, action.value],
        },
      };
    }

    case 'NEXT_STEP':
      return {
        ...state,
        currentStep: Math.min(state.currentStep + 1, state.totalSteps - 1),
      };

    case 'PREV_STEP':
      return {
        ...state,
        currentStep: Math.max(state.currentStep - 1, 0),
      };

    case 'GO_TO_STEP':
      return { ...state, currentStep: action.step };

    case 'START_SUBMIT':
      // Gecombineerde actie: start submitting EN wis vorige fout in één stap
      // (twee losse dispatches werkten niet: SET_ERROR zette isSubmitting terug op false)
      return {
        ...state,
        isSubmitting: true,
        error: null,
        sectionStatus: { preview: 'idle', technisch: 'idle', financieel: 'idle', strategisch: 'idle' },
        sectionContent: { preview: '', technisch: '', financieel: '', strategisch: '' },
      };

    case 'SET_SUBMITTING':
      return { ...state, isSubmitting: action.value };

    case 'START_SECTION':
      return {
        ...state,
        sectionStatus: { ...state.sectionStatus, [action.section]: 'loading' },
      };

    case 'COMPLETE_SECTION':
      return {
        ...state,
        sectionStatus: { ...state.sectionStatus, [action.section]: 'done' },
        sectionContent: { ...state.sectionContent, [action.section]: action.content },
        reportId: action.reportId || state.reportId,
      };

    case 'FAIL_SECTION':
      return {
        ...state,
        sectionStatus: { ...state.sectionStatus, [action.section]: 'error' },
      };

    case 'SET_REPORT':
      return {
        ...state,
        isSubmitting: false,
        isComplete: true,
        report: action.report,
        reportId: action.reportId || state.reportId,
        error: null,
      };

    case 'SET_ERROR':
      return { ...state, isSubmitting: false, error: action.error };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
export const WizardContext = createContext(null);

export function WizardProvider({ children }) {
  const [state, dispatch] = useReducer(wizardReducer, initialState);

  const setField = useCallback((field, value) => {
    dispatch({ type: 'SET_FIELD', field, value });
  }, []);

  const toggleArrayItem = useCallback((field, value) => {
    dispatch({ type: 'TOGGLE_ARRAY_ITEM', field, value });
  }, []);

  const nextStep = useCallback(() => dispatch({ type: 'NEXT_STEP' }), []);
  const prevStep = useCallback(() => dispatch({ type: 'PREV_STEP' }), []);
  const goToStep = useCallback((step) => dispatch({ type: 'GO_TO_STEP', step }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  // Hulpfunctie: haal één sectie op via de Netlify Function
  const fetchSection = useCallback(async (section, wizardData) => {
    dispatch({ type: 'START_SECTION', section });
    const response = await fetch('/.netlify/functions/generate-advice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...wizardData, section }),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      dispatch({ type: 'FAIL_SECTION', section });
      throw new Error(errData.error || `Server fout (${section}): ${response.status}`);
    }
    const result = await response.json();
    dispatch({
      type: 'COMPLETE_SECTION',
      section,
      content: result.report || '',
      reportId: result.reportId,
    });
    return result;
  }, []);

  const submitWizard = useCallback(async () => {
    dispatch({ type: 'START_SUBMIT' }); // zet isSubmitting: true + wist error in één render

    try {
      // Call 1: Preview (samenvatting + top 3 acties) — blokkeert zodat PreviewPage direct kan tonen
      const previewResult = await fetchSection('preview', state.data);
      const collected = { preview: previewResult.report || '' };
      const reportId = previewResult.reportId;

      // Calls 2 tot en met 4: parallel om wachttijd te beperken
      const rest = await Promise.all([
        fetchSection('technisch', state.data).then(r => ['technisch', r.report || '']),
        fetchSection('financieel', state.data).then(r => ['financieel', r.report || '']),
        fetchSection('strategisch', state.data).then(r => ['strategisch', r.report || '']),
      ]);
      for (const [key, content] of rest) collected[key] = content;

      // Samenvoegen tot één rapport in de juiste volgorde
      const fullReport = SECTIONS.map(s => collected[s]).filter(Boolean).join('\n\n');

      dispatch({ type: 'SET_REPORT', report: fullReport, reportId });
      return { report: fullReport, reportId };
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
      throw err;
    }
  }, [state.data, fetchSection]);

  const value = {
    ...state,
    setField,
    toggleArrayItem,
    nextStep,
    prevStep,
    goToStep,
    reset,
    submitWizard,
  };

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error('useWizard moet binnen WizardProvider gebruikt worden');
  return ctx;
}
