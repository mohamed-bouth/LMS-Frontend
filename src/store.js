import { configureStore } from "@reduxjs/toolkit";
import authReducer, { selectSession } from "./features/auth/store/authSlice.js";

function getSavedSession() {
  try {
    const savedSession = sessionStorage.getItem("lms-session");
    const session = savedSession ? JSON.parse(savedSession) : null;

    if (session?.token && session?.user) {
      return session;
    }

    sessionStorage.removeItem("lms-session");
  } catch {
    sessionStorage.removeItem("lms-session");
  }

  return null;
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  preloadedState: {
    auth: {
      session: getSavedSession(),
    },
  },
});

store.subscribe(() => {
  const session = selectSession(store.getState());

  if (session) {
    sessionStorage.setItem("lms-session", JSON.stringify(session));
  } else {
    sessionStorage.removeItem("lms-session");
  }
});