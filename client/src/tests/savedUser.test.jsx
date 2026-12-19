import { beforeEach, describe, expect, it, vi } from "vitest";

const user = { email: "sara@test.com", userName: "Sara Ali", isDriver: false }

// loading the store again = what happens when the page is refreshed
const refresh = async () => {
    vi.resetModules()
    const { default: store } = await import("../store/rideShareStore.jsx")
    const slice = await import("../features/userSlice.jsx")
    return { store, ...slice }
}

describe("stay logged in after refresh", () => {
    beforeEach(() => localStorage.clear())

    it("starts logged out when nothing is saved", async () => {
        const { store } = await refresh()
        expect(store.getState().user.currentUser).toBeNull()
    })

    it("keeps the user after a refresh", async () => {
        const first = await refresh()
        first.store.dispatch({ type: first.loginThunk.fulfilled.type, payload: { currentUser: user, message: "ok" } })
        first.store.dispatch(first.setDriver())

        const second = await refresh()
        expect(second.store.getState().user.currentUser).toEqual({ ...user, isDriver: true })
    })

    it("stays logged out after logout and refresh", async () => {
        const first = await refresh()
        first.store.dispatch({ type: first.loginThunk.fulfilled.type, payload: { currentUser: user, message: "ok" } })
        first.store.dispatch(first.logout())

        const second = await refresh()
        expect(second.store.getState().user.currentUser).toBeNull()
    })

    it("ignores broken saved data", async () => {
        localStorage.setItem("rideShareUser", "{not json")
        const { store } = await refresh()
        expect(store.getState().user.currentUser).toBeNull()
    })
})
