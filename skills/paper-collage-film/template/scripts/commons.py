"""Free archive pictures from Wikimedia Commons (rate limited: 12 s between calls, keep it).
python scripts/commons.py find "query" ["query"...]     titles, sizes, licences
python scripts/commons.py get "File title.jpg" raw/x.jpg [width=2400]"""
import json,subprocess,sys,time,urllib.parse as u
sys.stdout.reconfigure(encoding='utf-8');UA='Mozilla/5.0 collage-research'
if sys.argv[1]=='get':
    r=subprocess.run(['curl','-sL','--max-time','60','-w','%{http_code} %{content_type} %{size_download}','-A',UA,'-o',sys.argv[3],f'https://commons.wikimedia.org/wiki/Special:FilePath/{u.quote(sys.argv[2])}?width={sys.argv[4] if len(sys.argv)>4 else 2400}'],capture_output=True,text=True).stdout;print(sys.argv[3],r);sys.exit()
for k,q in enumerate(sys.argv[2:]):
    if k:time.sleep(12)
    p=u.urlencode(dict(action='query',generator='search',gsrsearch=q,gsrnamespace=6,gsrlimit=14,prop='imageinfo',iiprop='size|extmetadata',iiextmetadatafilter='LicenseShortName',format='json'));r=subprocess.run(['curl','-s','-A',UA,'https://commons.wikimedia.org/w/api.php?'+p],capture_output=True).stdout;print('##',q)
    try:d=json.loads(r)['query']['pages'].values()
    except Exception:print('  nothing, or rate limited:',r[:120]);continue
    for x in sorted(d,key=lambda x:x['index']):i=x['imageinfo'][0];print(' ',x['title'][5:120],'|',i['width'],i['height'],'|',i.get('extmetadata',{}).get('LicenseShortName',{}).get('value'))
