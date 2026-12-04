import { createContext, useContext, useEffect, useReducer } from "react";
import { appReducer, initialState } from "./appReducer.js";

const AppStateContext = createContext(null);
const AppDispatchContext = createContext(null);

export function AppProvider({ children, init = initialState }) {
  const [state, dispatch] = useReducer(appReducer, init);

  // Sync theme to <html data-theme> outside the reducer (side effect lives here).
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const state = useContext(AppStateContext);
  if (!state) throw new Error("useAppState must be inside AppProvider");
  return state;
}

export function useAppDispatch() {
  const dispatch = useContext(AppDispatchContext);
  if (!dispatch) throw new Error("useAppDispatch must be inside AppProvider");
  return dispatch;
}
