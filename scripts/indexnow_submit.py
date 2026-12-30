#!/usr/bin/env python3
"""Submit changed URLs to IndexNow AFTER key file is live in production.
Usage: python3 scripts/indexnow_submit.py URL [URL...]"""
import json,sys,urllib.request
KEY="fb64e1a56668b0e4ef21fa17d618e2fd"
urls=sys.argv[1:]
if not urls: sys.exit("pass at least one URL")
body=json.dumps({"host":"astroinsight.space","key":KEY,"keyLocation":f"https://astroinsight.space/{KEY}.txt","urlList":urls}).encode()
req=urllib.request.Request("https://api.indexnow.org/indexnow",data=body,headers={"Content-Type":"application/json; charset=utf-8"})
with urllib.request.urlopen(req) as r: print(r.status)
