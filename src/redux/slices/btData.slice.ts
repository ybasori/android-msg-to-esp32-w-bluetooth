import { createSlice } from '@reduxjs/toolkit'

const initialState: {
    idDevice: null | string
} = {
    idDevice: null,
  }

const btData = createSlice({
  name: 'BtData',
  initialState,
  reducers: {
    setDeviceId(state, action) {
        state.idDevice = action.payload
    },
  },
})

export const { setDeviceId } = btData.actions
export default btData.reducer