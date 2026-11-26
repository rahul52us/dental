package com.myclinic.app.rahul;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.MimeTypeMap;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "NativeFileHelper")
public class NativeFileHelperPlugin extends Plugin {

    private byte[] decodeBase64(String input) {
        if (input == null) return new byte[0];
        String clean = input;
        int commaIdx = input.indexOf(",");
        if (commaIdx != -1 && input.substring(0, commaIdx).contains("base64")) {
            clean = input.substring(commaIdx + 1);
        }
        return Base64.decode(clean, Base64.DEFAULT);
    }

    private String resolveMimeType(String fileName, String providedMime) {
        if (providedMime != null && !providedMime.isEmpty()) {
            return providedMime;
        }
        if (fileName != null) {
            String lower = fileName.toLowerCase();
            if (lower.endsWith(".pdf")) return "application/pdf";
            if (lower.endsWith(".xlsx")) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            if (lower.endsWith(".xls")) return "application/vnd.ms-excel";
            if (lower.endsWith(".csv")) return "text/csv";
            String ext = MimeTypeMap.getFileExtensionFromUrl(fileName);
            if (ext != null) {
                String guessed = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext.toLowerCase());
                if (guessed != null) return guessed;
            }
        }
        return "application/octet-stream";
    }

    @PluginMethod
    public void saveAndOpenFile(PluginCall call) {
        String base64 = call.getString("base64");
        String fileName = call.getString("fileName", "document.pdf");
        String mimeType = resolveMimeType(fileName, call.getString("mimeType"));
        boolean openAfterSave = Boolean.TRUE.equals(call.getBoolean("openAfterSave", true));

        if (base64 == null || base64.isEmpty()) {
            call.reject("Missing file data");
            return;
        }

        try {
            byte[] bytes = decodeBase64(base64);
            String safeName = fileName.replaceAll("[^a-zA-Z0-9._-]", "_");

            // 1. Save to public Downloads folder
            String savedLocation = "Downloads/" + safeName;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContext().getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri downloadUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (downloadUri != null) {
                    try (OutputStream out = resolver.openOutputStream(downloadUri)) {
                        if (out != null) {
                            out.write(bytes);
                            out.flush();
                        }
                    }
                }
            } else {
                File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!downloadsDir.exists()) downloadsDir.mkdirs();
                File outFile = new File(downloadsDir, safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(bytes);
                    fos.flush();
                }
                savedLocation = outFile.getAbsolutePath();
            }

            // 2. Write to cache for FileProvider viewing
            if (openAfterSave) {
                File cacheFile = new File(getContext().getCacheDir(), safeName);
                try (FileOutputStream fos = new FileOutputStream(cacheFile)) {
                    fos.write(bytes);
                    fos.flush();
                }
                Uri contentUri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    cacheFile
                );

                Intent viewIntent = new Intent(Intent.ACTION_VIEW);
                viewIntent.setDataAndType(contentUri, mimeType);
                viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

                try {
                    Intent chooser = Intent.createChooser(viewIntent, "Open " + safeName);
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(chooser);
                } catch (Exception e) {
                    // Fallback to share sheet if no direct viewer is found
                    Intent shareIntent = new Intent(Intent.ACTION_SEND);
                    shareIntent.setType(mimeType);
                    shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                    shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    Intent chooser = Intent.createChooser(shareIntent, "Share / Open " + safeName);
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(chooser);
                }
            }

            JSObject result = new JSObject();
            result.put("saved", true);
            result.put("fileName", safeName);
            result.put("path", savedLocation);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Failed to save/open file: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void renderPdfPages(PluginCall call) {
        String base64 = call.getString("base64");
        Integer maxPagesObj = call.getInt("maxPages", 20);
        int maxPages = maxPagesObj != null ? maxPagesObj : 20;

        if (base64 == null || base64.isEmpty()) {
            call.reject("Missing PDF data");
            return;
        }

        File tempFile = null;
        try {
            byte[] bytes = decodeBase64(base64);
            tempFile = File.createTempFile("preview_", ".pdf", getContext().getCacheDir());
            try (FileOutputStream fos = new FileOutputStream(tempFile)) {
                fos.write(bytes);
                fos.flush();
            }

            JSArray pages = new JSArray();
            int totalPages;
            try (ParcelFileDescriptor pfd = ParcelFileDescriptor.open(tempFile, ParcelFileDescriptor.MODE_READ_ONLY);
                 PdfRenderer renderer = new PdfRenderer(pfd)) {
                totalPages = renderer.getPageCount();
                int count = Math.min(totalPages, maxPages);
                for (int i = 0; i < count; i++) {
                    try (PdfRenderer.Page page = renderer.openPage(i)) {
                        int targetWidth = 1100;
                        float scale = (float) targetWidth / Math.max(1, page.getWidth());
                        int targetHeight = Math.max(1, Math.round(page.getHeight() * scale));

                        Bitmap bitmap = Bitmap.createBitmap(targetWidth, targetHeight, Bitmap.Config.ARGB_8888);
                        Canvas canvas = new Canvas(bitmap);
                        canvas.drawColor(Color.WHITE);
                        page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);

                        ByteArrayOutputStream baos = new ByteArrayOutputStream();
                        bitmap.compress(Bitmap.CompressFormat.JPEG, 88, baos);
                        bitmap.recycle();

                        String pageBase64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
                        pages.put("data:image/jpeg;base64," + pageBase64);
                    }
                }
            }

            JSObject result = new JSObject();
            result.put("pages", pages);
            result.put("totalPages", totalPages);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Failed to render PDF: " + e.getMessage(), e);
        } finally {
            if (tempFile != null && tempFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                tempFile.delete();
            }
        }
    }
}
