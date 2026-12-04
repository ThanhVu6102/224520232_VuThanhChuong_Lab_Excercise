import { seedEvidence } from "../data/evidence.js";

export const initialState = {
  theme: "dark",
  activeTab: "reels",
  evidenceList: seedEvidence,
  filterTag: "",
  currentPage: 1,
  pageSize: 6,
  roomId: "appeal-hub",
  messages: [],
};

// Pure: no fetch, no DOM, no Date.now() - same input always gives same output.
export function appReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "SET_TAB":
      return { ...state, activeTab: action.payload };
    case "LOAD_EVIDENCE":
      return { ...state, evidenceList: action.payload, currentPage: 1 };
    case "SET_FILTER":
      return { ...state, filterTag: action.payload, currentPage: 1 };
    case "SET_PAGE":
      return { ...state, currentPage: action.payload };
    case "REEL_UPDATED":
      return {
        ...state,
        evidenceList: state.evidenceList.map((item) =>
          item._id === action.payload._id ? action.payload : item,
        ),
      };
    case "SET_ROOM":
      return { ...state, roomId: action.payload, messages: [] };
    case "LOAD_MESSAGES":
      return { ...state, messages: action.payload };
    case "APPEND_MESSAGE":
      // Stream and POST response can both deliver the same doc: dedupe by _id.
      if (state.messages.some((m) => m._id === action.payload._id))
        return state;
      return { ...state, messages: [...state.messages, action.payload] };
    default:
      return state;
  }
}
