"use client"

import dynamic from "next/dynamic"

// Each app's view, loaded when the app first opens instead of with the page. Both shells list every app, but a
// visitor opens a few, and the phone shouldn't download all of them before it can show the home screen
const About = dynamic(() => import("./about").then((m) => m.About))
const AskMe = dynamic(() => import("./ask-me").then((m) => m.AskMe))
const Calendar = dynamic(() => import("./calendar/calendar").then((m) => m.Calendar))
const Contact = dynamic(() => import("./contact").then((m) => m.Contact))
const Contacts = dynamic(() => import("./contacts").then((m) => m.Contacts))
const Cursor = dynamic(() => import("./cursor/cursor").then((m) => m.Cursor))
const IphoneMirroring = dynamic(() => import("./iphone-mirroring/iphone-mirroring").then((m) => m.IphoneMirroring))
const Notes = dynamic(() => import("./notes").then((m) => m.Notes))
const Resume = dynamic(() => import("./resume").then((m) => m.Resume))
const Terminal = dynamic(() => import("./terminal").then((m) => m.Terminal))

export { About, AskMe, Calendar, Contact, Contacts, Cursor, IphoneMirroring, Notes, Resume, Terminal }
