# 📸 Image & PDF Upload - Visual Guide

## Dashboard Flow

```
┌─────────────────────────────────────────────────────┐
│         ClaimSwift Dashboard                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Welcome, John Doe              [🚪 Logout]        │
│                                                     │
│  ┌────────────────────────────────────────────┐    │
│  │ Your Profile Information                   │    │
│  ├────────────────────────────────────────────┤    │
│  │ Username: John Doe                         │    │
│  │ Email: john@example.com                    │    │
│  └────────────────────────────────────────────┘    │
│                                                     │
│  [✅ Create New Claim]  ← Click to create claim   │
│                                                     │
│  ┌────────────────────────────────────────────┐    │
│  │ 📋 My Claims                           (2) │    │
│  ├──────┬────────┬──────────┬─────┬──────┬────┤    │
│  │Claim #│Status  │Estimation│Date │Parts │Act.│    │
│  ├──────┼────────┼──────────┼─────┼──────┼────┤    │
│  │  #17 │⚠️ PEND │Pending   │..... │  -   │👁 │    │
│  │  #16 │✅ APP  │₹65,000   │..... │  2   │👁 │    │
│  └──────┴────────┴──────────┴─────┴──────┴────┘    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Claim Upload Form

```
┌─────────────────────────────────────────────────┐
│  Create New Insurance Claim                     │
├─────────────────────────────────────────────────┤
│                                                 │
│  Damage Image *                                 │
│  ┌───────────────────────────────────────┐     │
│  │ Choose file...                        │ [📁]│
│  └───────────────────────────────────────┘     │
│  ✓ car-damage.jpg                              │
│                                                 │
│  Supporting Document (PDF)                      │
│  ┌───────────────────────────────────────┐     │
│  │ Choose file...                        │ [📁]│
│  └───────────────────────────────────────┘     │
│  ✓ police-report.pdf                           │
│                                                 │
│                          [✉️ Submit Claim]     │
│                                                 │
└─────────────────────────────────────────────────┘
```

## Expanded Claim View (After Clicking View)

```
┌──────────────────────────────────────────────────────┐
│ My Claims - Claim #17 Details                        │
├──────────────────────────────────────────────────────┤
│                                                      │
│ 📄 Claim #17 - Uploaded Documents          [Hide 🔽]│
│                                                      │
│ ┌────────────────────────────────────────────────┐  │
│ │ 🖼️ Damaged Vehicle Image:                      │  │
│ │                                                │  │
│ │    ┌──────────────────────────┐               │  │
│ │    │                          │               │  │
│ │    │   [Car Damage Photo]     │  500x400px   │  │
│ │    │                          │               │  │
│ │    └──────────────────────────┘               │  │
│ │    [🔗 Open in New Tab]                       │  │
│ │                                                │  │
│ ├────────────────────────────────────────────────┤  │
│ │ 📄 Supporting Document (PDF):                 │  │
│ │                                                │  │
│ │    [📥 Download PDF] [🔗 Open PDF]           │  │
│ │                                                │  │
│ │    ┌──────────────────────────────────────┐   │  │
│ │    │  PDF Document Viewer                 │   │  │
│ │    │  [Page 1]                            │   │  │
│ │    │                                      │   │  │
│ │    │  Police Report                       │   │  │
│ │    │  [PDF content...]                    │   │  │
│ │    │                                      │   │  │
│ │    └──────────────────────────────────────┘   │  │
│ │    Height: 600px                              │  │
│ │                                                │  │
│ └────────────────────────────────────────────────┘  │
│                                                      │
│ ┌────────────────────────────────────────────────┐  │
│ │ 🔧 Claim #17 - Approved Parts                 │  │
│ │                                                │  │
│ │  Part Name          │  Amount                 │  │
│ │  ────────────────────────────                 │  │
│ │  Door               │  ₹8,000                 │  │
│ │  Bumper             │  ₹5,500                 │  │
│ │                                                │  │
│ └────────────────────────────────────────────────┘  │
│                                                      │
└──────────────────────────────────────────────────────┘
```

## File Loading States

### State 1: Loading Files
```
┌──────────────────────────────────────┐
│ 📄 Claim #17 - Uploaded Documents   │
├──────────────────────────────────────┤
│                                      │
│      ⏳ Loading uploaded documents... │
│                                      │
│      [spinner animation]             │
│                                      │
└──────────────────────────────────────┘
```

### State 2: Files Loaded Successfully
```
┌──────────────────────────────────────────────┐
│ 🖼️ Damaged Vehicle Image:                   │
│                                              │
│    ┌────────────────────┐                   │
│    │  [Image Preview]   │                   │
│    │  [300x250 display] │                   │
│    └────────────────────┘                   │
│    [🔗 Open in New Tab]                     │
│                                              │
│ 📄 Supporting Document (PDF):               │
│                                              │
│    [📥 Download PDF] [🔗 Open PDF]         │
│    [500px PDF viewer]                       │
│                                              │
└──────────────────────────────────────────────┘
```

### State 3: Image Not Available
```
┌──────────────────────────────────────────────┐
│ 🖼️ Damaged Vehicle Image:                   │
│                                              │
│ ⚠️ Image Not Available                       │
│ The image could not be loaded. Check:        │
│ • Backend server running on port 8080       │
│ • Image was uploaded successfully            │
│ • Contact support if problem persists        │
│                                              │
└──────────────────────────────────────────────┘
```

### State 4: PDF Not Uploaded
```
┌──────────────────────────────────────────────┐
│ 📄 Supporting Document (PDF):                │
│                                              │
│ ℹ️ No PDF Uploaded                           │
│ PDF documents are optional. Submit without   │
│ PDF and add later if needed.                 │
│                                              │
└──────────────────────────────────────────────┘
```

## Claims Table - Action Column

### Before Clicking View
```
┌─────────────────────────────────────┐
│ Claim │ Status │ Date │ Action      │
├─────────────────────────────────────┤
│ #17   │ 🟡 PEND│ ...  │ [👁️ View]  │
│ #16   │ 🟢 APP │ ...  │ [👁️ View]  │
│ #15   │ 🔴 DIS │ ...  │ [👁️ View]  │
└─────────────────────────────────────┘
```

### After Clicking View (Expanded)
```
┌─────────────────────────────────────┐
│ Claim │ Status │ Date │ Action      │
├─────────────────────────────────────┤
│ #17   │ 🟡 PEND│ ...  │ [🔽 Hide]  │  ← Button changed
│ #16   │ 🟢 APP │ ...  │ [👁️ View]  │
│ #15   │ 🔴 DIS │ ...  │ [👁️ View]  │
└─────────────────────────────────────┘
    ↓
┌──────────────────────────────────────┐
│ [Expanded claim details here...]     │
│ [Images and PDFs displayed]          │
└──────────────────────────────────────┘
```

## Browser Console - Success Log

```javascript
Console Output:
────────────────────────────────────────
📥 Loading files for claim: 17

✅ Image loaded from endpoint: 45280 bytes
✅ PDF loaded from endpoint: 120450 bytes

✅ Claim view loaded successfully!
────────────────────────────────────────
```

## Browser Console - With Fallback

```javascript
Console Output:
────────────────────────────────────────
📥 Loading files for claim: 17

⚠️ Endpoint /image failed, trying fallback method...
   Status: 404
✅ Image loaded from claim data

⚠️ Endpoint /pdf failed, trying fallback method...
   Status: 404
✅ PDF loaded from claim data

✅ Claim view loaded successfully!
────────────────────────────────────────
```

## Mobile View (Responsive Design)

### Claim List - Mobile
```
┌─────────────────────────┐
│ 🛡️ My Claims         [2]│
├─────────────────────────┤
│                         │
│ Claim #17               │
│ Status: 🟡 PENDING      │
│ Est: Pending            │
│ [👁️ View]              │
│                         │
│ ─────────────────────── │
│                         │
│ Claim #16               │
│ Status: 🟢 APPROVED     │
│ Est: ₹65,000            │
│ [👁️ View]              │
│                         │
└─────────────────────────┘
```

### Claim Details - Mobile
```
┌──────────────────────────┐
│ Claim #17 Documents[Hide]│
├──────────────────────────┤
│                          │
│ 🖼️ Vehicle Image:        │
│ ┌──────────────┐         │
│ │              │         │
│ │ [Image Full] │         │
│ │  Width      │         │
│ │              │         │
│ └──────────────┘         │
│ [🔗 Open]               │
│                          │
│ ─────────────────────   │
│                          │
│ 📄 PDF Document:         │
│ ℹ️ No PDF uploaded        │
│                          │
│ ─────────────────────   │
│                          │
│ 🔧 Approved Parts:       │
│ Door    | ₹8,000         │
│ Bumper  | ₹5,500         │
│                          │
└──────────────────────────┘
```

## User Interaction Flow

```
Start
  │
  ├─→ Click "Create New Claim"
  │      │
  │      ├─→ Select Image (required)
  │      ├─→ Select PDF (optional)
  │      └─→ Click "Submit"
  │             │
  │             ├─→ ✅ Success message
  │             └─→ Claim appears in table
  │
  ├─→ Find claim in table
  │      │
  │      └─→ Click "👁️ View" button
  │             │
  │             ├─→ Claim details expand
  │             ├─→ Images load
  │             ├─→ PDF loads (if uploaded)
  │             │
  │             ├─→ Can view image
  │             ├─→ Can view PDF
  │             ├─→ Can download PDF
  │             ├─→ Can open in new tab
  │             │
  │             └─→ Click "🔽 Hide" to collapse
  │
  └─→ End
```

## Color Coding

```
Status Indicators:
🟡 PENDING      - Yellow badge, awaiting approval
🟢 APPROVED     - Green badge, approved by agent
🔴 DISAPPROVED  - Red badge, rejected

Action Buttons:
👁️ VIEW      - View claim details
🔽 HIDE      - Hide claim details
📥 DOWNLOAD  - Download PDF file
🔗 OPEN      - Open in new window
✉️ SUBMIT    - Submit the claim

Messages:
✅ Success    - Green background
⚠️ Warning    - Yellow background
❌ Error      - Red background
ℹ️ Info       - Blue background
```

## File Types Supported

```
Image Files:
✅ JPEG (.jpg, .jpeg)
✅ PNG (.png)
✅ GIF (.gif)
✅ WebP (.webp)
❌ BMP (not recommended)
❌ TIFF (not recommended)

PDF Files:
✅ PDF (.pdf)
❌ All other formats

Size Recommendations:
- Images: 100KB - 10MB (smaller loads faster)
- PDFs: 100KB - 20MB
```

---

This visual guide helps understand the complete flow and interface of the new image/PDF upload feature!
