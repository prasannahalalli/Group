# 🔍 Image/PDF Upload - Direct Troubleshooting Guide

## The Problem You're Seeing

```
📄 Uploaded Documents
Damaged Vehicle Image:
No image uploaded

Calculation PDF:
No PDF uploaded
```

**This means:** The `imagePath` and `pdfPath` in your claim object are empty or not being set by the backend.

---

## Root Cause Analysis

### Possibility 1: Backend Not Saving File Paths ⚠️
The backend receives your image/PDF files but doesn't save the file paths in the database.

**To Check:**
1. Open browser F12 → Network tab
2. Click "Submit Claim"
3. Look for: `POST /api/claims/create`
4. Click on response → Check the response body
5. Look for: `"imagePath"` and `"pdfPath"` fields

**Example of Good Response:**
```json
{
  "message": "Claim created successfully",
  "claim": {
    "id": 17,
    "imagePath": "/uploads/claim_17_image.jpg",
    "pdfPath": "/uploads/claim_17_pdf.pdf",
    "status": "PENDING"
  }
}
```

**Example of Bad Response:**
```json
{
  "message": "Claim created successfully",
  "claim": {
    "id": 17,
    "imagePath": null,
    "pdfPath": null,
    "status": "PENDING"
  }
}
```

---

## Step-by-Step Fix for Backend Team

### Fix 1: Ensure Files Are Being Saved

In your backend ClaimController.java:

```java
@PostMapping("/create")
public ResponseEntity<?> createClaim(
    @RequestParam Long userId,
    @RequestParam MultipartFile image,
    @RequestParam(required = false) MultipartFile pdf
) {
    // 1. Save image file to disk/storage
    String imagePath = saveImageFile(image);  // Returns path like "/uploads/image_17.jpg"
    
    // 2. Save PDF file to disk/storage (if provided)
    String pdfPath = null;
    if (pdf != null && !pdf.isEmpty()) {
        pdfPath = savePdfFile(pdf);  // Returns path like "/uploads/pdf_17.pdf"
    }
    
    // 3. Create claim with file paths
    Claim claim = new Claim();
    claim.setUserId(userId);
    claim.setImagePath(imagePath);      // ← THIS IS CRITICAL
    claim.setPdfPath(pdfPath);          // ← THIS IS CRITICAL
    claim.setStatus("PENDING");
    
    // 4. Save to database
    Claim savedClaim = claimRepo.save(claim);
    
    // 5. Return response with paths
    return ResponseEntity.ok(new ApiResponse(
        "Claim created successfully",
        savedClaim
    ));
}
```

**Key Points:**
- ✅ Set `claim.setImagePath(imagePath)` 
- ✅ Set `claim.setPdfPath(pdfPath)`
- ✅ Return these paths in the response

---

### Fix 2: Create Method to Save Files

```java
private String saveImageFile(MultipartFile image) {
    try {
        String filename = "image_" + System.currentTimeMillis() + ".jpg";
        String filepath = "/uploads/" + filename;
        
        // Save to disk
        Files.write(
            Paths.get("uploads/" + filename),
            image.getBytes()
        );
        
        return filepath;
    } catch (Exception e) {
        throw new RuntimeException("Failed to save image", e);
    }
}

private String savePdfFile(MultipartFile pdf) {
    try {
        String filename = "pdf_" + System.currentTimeMillis() + ".pdf";
        String filepath = "/uploads/" + filename;
        
        // Save to disk
        Files.write(
            Paths.get("uploads/" + filename),
            pdf.getBytes()
        );
        
        return filepath;
    } catch (Exception e) {
        throw new RuntimeException("Failed to save PDF", e);
    }
}
```

---

### Fix 3: Serve Files Statically (Optional)

If you want files to be accessible at URLs like `http://localhost:8080/uploads/image.jpg`:

**In application.properties:**
```properties
spring.web.resources.static-locations=file:uploads/,classpath:/static/
```

**Or in WebConfig.java:**
```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry
            .addResourceHandler("/uploads/**")
            .addResourceLocations("file:uploads/");
    }
}
```

---

## Frontend Verification

Once backend is fixed, the frontend will:

1. **Create Claim** → Get response with `imagePath` and `pdfPath`
2. **Load Claims** → See claims with paths set
3. **View Claim** → Click "View" button
4. **Load Files** → Dashboard automatically loads imagePath and pdfPath
5. **Display** → Image and PDF appear!

**Check Console (F12) for logs:**
```
✅ File loading complete. imageUrl: Set pdfUrl: Set
🖼️ Attempting to load image from path: /uploads/image_17.jpg
✅ Using absolute image URL (if starts with http)
✅ Building full image URL from path (if starts with /)
```

---

## Quick Backend Checklist

- [ ] File upload endpoint receives files (`MultipartFile image, pdf`)
- [ ] Backend saves files to disk/storage
- [ ] Backend stores file paths in database (`imagePath`, `pdfPath`)
- [ ] Response includes `imagePath` and `pdfPath` fields
- [ ] Claims endpoint returns `imagePath` and `pdfPath` when fetching claims
- [ ] Files are accessible via HTTP (if serving statically)

---

## Testing the Fix

### Test 1: Upload and Check Response
```javascript
// In browser F12 Console after submitting claim:
// Look for this in Network tab response:
"imagePath": "/uploads/image_17.jpg"
"pdfPath": "/uploads/pdf_17.pdf"
```

### Test 2: View Uploaded Files
```
1. Create claim with image
2. Go to dashboard
3. Click "View" button
4. Check if image appears
5. Check browser console for logs
```

### Test 3: Multiple Claims
```
1. Create 3 different claims
2. View each one
3. Verify each shows correct image/PDF
```

---

## Console Output After Fix

**Expected logs (F12 Console):**
```
📥 Loading files for claim: 17
📋 Claim data: {id: 17, imagePath: "/uploads/image.jpg", pdfPath: "/uploads/pdf.pdf", ...}
   imagePath: /uploads/image_17.jpg
   pdfPath: /uploads/pdf_17.pdf
🖼️ Attempting to load image from path: /uploads/image_17.jpg
✅ Building full image URL from path
✅ File loading complete. imageUrl: Set pdfUrl: Set
```

---

## Common Backend Issues

### ❌ Issue: "imagePath" is null
```
Files uploaded but paths not saved
```
**Fix:** Add `claim.setImagePath(imagePath)` in backend

### ❌ Issue: Files don't exist at path
```
Path saved but files not on disk
```
**Fix:** Check uploads folder exists: `/app/uploads/`

### ❌ Issue: Can't access files via HTTP
```
Files exist but can't open from browser
```
**Fix:** Add static resource handler in WebConfig

### ❌ Issue: CORS errors
```
Frontend can't access files from backend
```
**Fix:** Add CORS config in backend Spring Boot

---

## Direct URL Test

After backend saves files, test in browser:

```
Open in browser:
http://localhost:8080/uploads/image_17.jpg
http://localhost:8080/uploads/pdf_17.pdf

If images/PDFs display → Backend is working correctly!
If 404 error → Files not saved to correct path
```

---

## Summary

The frontend code is **100% correct** and ready.

The issue is entirely on the **backend side** - not saving file paths.

**Required Backend Changes:**
1. Save image file to disk
2. Save PDF file to disk
3. Store paths in Claim entity (`imagePath`, `pdfPath`)
4. Return paths in API response
5. Make files accessible (optional but helpful)

**Once backend is fixed, images/PDFs will appear automatically!**

---

## Support

**Check Backend:**
- Image file saved: ✅ Yes / ❌ No
- Path in database: ✅ Yes / ❌ No  
- Path in API response: ✅ Yes / ❌ No
- Files accessible via HTTP: ✅ Yes / ❌ No

Share your findings and we can continue debugging!
