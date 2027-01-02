#!/usr/bin/env python3
"""Asks Apple whether the key works, and says in plain words what is wrong if not. Only reads, and never prints a secret.
Usage: apple.py <key file>   with KEY_ID, ISSUER and TEAM set"""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
KEY, APP = sys.argv[1], 'com.cardealerempire.game'
kid, iss, team = (''.join(os.environ.get(k, '').split()) for k in ('KEY_ID', 'ISSUER', 'TEAM'))
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b'=').decode()

def raw(der):  # openssl writes the signature in one form, Apple wants the two numbers side by side
    i, out = 4 if der[1] & 0x80 else 2, b''
    if der[1] & 0x80: i = 2 + (der[1] & 0x7f)
    for _ in range(2):
        n = der[i + 1]; out += der[i + 2:i + 2 + n].lstrip(b'\0').rjust(32, b'\0'); i += 2 + n
    return out

def token(k, who):
    now = int(time.time())
    head = b64(json.dumps({'alg': 'ES256', 'kid': k, 'typ': 'JWT'}).encode()) + '.' + b64(json.dumps({**who, 'iat': now - 30, 'exp': now + 600, 'aud': 'appstoreconnect-v1'}).encode())
    return head + '.' + b64(raw(subprocess.run(['openssl', 'dgst', '-sha256', '-sign', KEY], input=head.encode(), capture_output=True, check=True).stdout))

def ask(path, k=kid, who=None):
    req = urllib.request.Request('https://api.appstoreconnect.apple.com/v1/' + path, headers={'Authorization': 'Bearer ' + token(k, who or {'iss': iss})})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try: body = json.loads(e.read())
        except ValueError: body = {}
        return e.code, body

def stop(text): print('::error::' + text); sys.exit(1)
codes = lambda b: ', '.join(sorted({x.get('code', '?') for x in b.get('errors', [])}))

if __name__ == '__main__':
    st, apps = ask('apps?' + urllib.parse.urlencode({'filter[bundleId]': APP, 'fields[apps]': 'bundleId,name'}))
    print('Apple answered', st, codes(apps))
    if st == 401:
        if team != kid and ask('apps?limit=1', team)[0] != 401: stop('ASC_KEY_ID and APPLE_TEAM_ID are swapped. Trade the two values.')
        if ask('apps?limit=1', kid, {'sub': 'user'})[0] != 401: stop('This is an Individual Key. Uploading needs a Team Key with the Admin role.')
        stop('Apple does not know this key. ASC_KEY_ID, ASC_ISSUER_ID and the key file must all come from the same Team Key, and the key must not be revoked.')
    if st == 403: stop('Apple knows the key but does not allow it. Either an agreement is waiting to be accepted in App Store Connect under Business, or the key needs the Admin role. (' + codes(apps) + ')')
    if st != 200: stop(f'Apple answered {st}. Try again in a few minutes.')
    print('The key works.')
    st, ids = ask('bundleIds?' + urllib.parse.urlencode({'filter[identifier]': APP, 'limit': 200}))
    mine = [x['attributes'] for x in ids.get('data', []) if x['attributes']['identifier'] == APP]
    if st == 200 and not mine: stop(f'The app ID {APP} is not registered on developer.apple.com yet.')
    if mine and mine[0].get('seedId') and mine[0]['seedId'] != team: stop('APPLE_TEAM_ID is not the team that owns this app. Copy the Team ID again from Membership details.')
    if not [a for a in apps.get('data', []) if a['attributes']['bundleId'] == APP]: stop(f'There is no app in App Store Connect that uses {APP}. Open Apps, tap + and New App, and pick that bundle ID.')
    st, certs = ask('certificates?limit=1')
    if st == 403: stop('The key needs the Admin role. Make a new Team Key with Admin and use that one.')
    print('The app is there, and the key may sign it.')
