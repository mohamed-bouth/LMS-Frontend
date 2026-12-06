import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  session: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession: (state, action) => {
      state.session = action.payload;
    },
    logout: (state) => {
      state.session = null;
    },
  },
});

export const { setSession, logout } = authSlice.actions;

export const selectSession = (state) => state.auth.session;
export const selectUser = (state) => state.auth.session?.user;
export const selectToken = (state) => state.auth.session?.token;
export const selectIsAuthenticated = (state) => Boolean(state.auth.session?.token);
export const selectIsManager = (state) =>
  ["admin", "trainer"].includes(state.auth.session?.user?.role?.toLowerCase());

export default authSlice.reducer;