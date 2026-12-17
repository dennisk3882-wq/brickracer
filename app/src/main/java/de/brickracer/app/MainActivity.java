package de.brickracer.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net";
    private static final String ROOT="https://"+HOST+"/assets/www/";
    private static final int OPEN=100,SAVE=101;
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private File pendingFile;
    private final Map<String,Export> exports=new HashMap<>();
    private static final long MAX_EXPORT=64L*1024*1024;
    private static final class Export { File file; String name,mime; long size; boolean finished; Export(File f,String n,String m){file=f;name=n;mime=m;} }
    @Override public void onCreate(Bundle state){
        super.onCreate(state); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); immersive();
        web=new WebView(this);web.setBackgroundColor(0xff111820);setContentView(web);
        WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setAllowFileAccessFromFileURLs(false);s.setAllowUniversalAccessFromFileURLs(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setMediaPlaybackRequiresUserGesture(true);s.setSupportMultipleWindows(false);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSafeBrowsingEnabled(true);
        web.addJavascriptInterface(new ExportBridge(),"BrickRacerAndroid");
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                Uri u=req.getUrl(); if(online(u))return null; if(!local(u))return error(403,"Blocked");
                String path=u.getPath().substring("/assets/".length());
                if(path.contains("..")||path.indexOf('\\')>=0||!path.startsWith("www/"))return error(403,"Blocked");
                try {String mime=path.endsWith(".html")?"text/html":path.endsWith(".js")||path.endsWith(".mjs")?"text/javascript":path.endsWith(".json")?"application/json":path.endsWith(".txt")?"text/plain":"application/octet-stream";return new WebResourceResponse(mime,mime.startsWith("text/")||mime.equals("application/json")?"UTF-8":null, getAssets().open(path, android.content.res.AssetManager.ACCESS_STREAMING));}catch(IOException e){return error(404,"Not Found");}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(local(u))return false;if(r.isForMainFrame()&&r.hasGesture()&&"https".equals(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){toast("Kein Browser verfügbar");}}return true;}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(chooser!=null)chooser.onReceiveValue(null);chooser=callback;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("*/*");i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try{startActivityForResult(i,OPEN);}catch(Exception e){chooser.onReceiveValue(null);chooser=null;toast("Dateiauswahl nicht verfügbar");}return true;
            }
        });
        web.loadUrl(ROOT+"index.html");
    }
    private static boolean online(Uri u){return "https".equals(u.getScheme())&&(u.getPort()==-1||u.getPort()==443)&&u.getPath()!=null&&(("brickracer-online.onrender.com".equals(u.getHost())&&u.getPath().startsWith("/api/"))||("blockbound-koop.onrender.com".equals(u.getHost())&&u.getPath().startsWith("/brickracer/api/")));}
    private static boolean local(Uri u){return "https".equals(u.getScheme())&&HOST.equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443)&&u.getPath()!=null&&u.getPath().startsWith("/assets/www/");}
    private static WebResourceResponse error(int code,String msg){return new WebResourceResponse("text/plain","UTF-8",code,msg,Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    private void immersive(){getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
    @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)immersive();}
    @Override protected void onPause(){if(web!=null){web.evaluateJavascript("if(typeof running!=='undefined'){running=false;}",null);web.onPause();}super.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    private void toast(String msg){runOnUiThread(()->Toast.makeText(this,msg,Toast.LENGTH_LONG).show());}
    private void deleteExport(Export e){if(e!=null)e.file.delete();}
    final class ExportBridge {
        @JavascriptInterface public synchronized String beginSave(String name,String mime){
            if(exports.size()>=2||pendingFile!=null)return "";
            try{String n=(name==null?"BrickRacer.json":name).replaceAll("[^\\p{L}\\p{N}_. -]","_");if(n.length()>100)n=n.substring(0,100);if(n.isEmpty())n="BrickRacer.json";String m=("image/png".equals(mime)||"application/json".equals(mime)||"text/csv".equals(mime))?mime:"application/octet-stream";String token=UUID.randomUUID().toString();exports.put(token,new Export(File.createTempFile("brick-export-",".tmp",getCacheDir()),n,m));return token;}catch(IOException e){return "";}
        }
        @JavascriptInterface public synchronized boolean appendSave(String token,String chunk){Export e=exports.get(token);if(e==null||e.finished||chunk==null||chunk.length()>100000)return false;try{byte[] data=Base64.decode(chunk,Base64.DEFAULT);if(e.size+data.length>MAX_EXPORT){deleteExport(exports.remove(token));return false;}try(OutputStream out=new FileOutputStream(e.file,true)){out.write(data);}e.size+=data.length;return true;}catch(Exception ex){deleteExport(exports.remove(token));return false;}}
        @JavascriptInterface public synchronized void cancelSave(String token){deleteExport(exports.remove(token));}
        @JavascriptInterface public synchronized boolean finishSave(String token){Export e=exports.remove(token);if(e==null||pendingFile!=null){deleteExport(e);return false;}e.finished=true;pendingFile=e.file;runOnUiThread(()->{try{Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType(e.mime);i.putExtra(Intent.EXTRA_TITLE,e.name);startActivityForResult(i,SAVE);}catch(Exception ex){pendingFile=null;e.file.delete();toast("Speichern nicht möglich");}});return true;}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==OPEN){if(chooser!=null){Uri u=result==RESULT_OK&&data!=null?data.getData():null;chooser.onReceiveValue(u==null?null:new Uri[]{u});chooser=null;}}else if(request==SAVE){File f=pendingFile;pendingFile=null;if(f!=null){Uri u=result==RESULT_OK&&data!=null?data.getData():null;if(u==null)f.delete();else new Thread(()->{try(InputStream in=new FileInputStream(f);OutputStream out=getContentResolver().openOutputStream(u,"w")){if(out==null)throw new IOException("No output");byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);toast("Datei gespeichert");}catch(Exception e){toast("Speichern fehlgeschlagen: "+e.getMessage());}finally{f.delete();}}).start();}}}
    @Override public void onBackPressed(){if(web!=null)web.evaluateJavascript("(()=>{let o=document.getElementById('raceOverlay');if(o&&!o.hidden){document.getElementById('raceBack')?.click();return true}return false})()",handled->{if(!"true".equals(handled))super.onBackPressed();});else super.onBackPressed();}
    @Override protected void onDestroy(){for(Export e:exports.values())deleteExport(e);exports.clear();if(pendingFile!=null)pendingFile.delete();if(chooser!=null)chooser.onReceiveValue(null);if(web!=null){web.removeJavascriptInterface("BrickRacerAndroid");web.destroy();web=null;}super.onDestroy();}
}
