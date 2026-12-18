Open Console

Open Console is a local party games platform where the tv or pc browser is the shared screen and every phone becomes a controler

the current mvp is designed to run on a home wifi network lan no online hosting is required

What is inside

room codes for joining from phones
first player to join becomes the host
screen is display only all controls are on the phone
arabic english ui with rtl ltr toggle
three games
Imposter
Fastio
Draw and Guess

Project structre

client React TypeScript Vite frontend
Server Node js Socket IO realtime server
shared types ts shared client server contract
guide quick run guide and troubleshooting notes

Requirments

Node js 18 plus and npm
a tv or pc browser for the screen
phone browsers on the same wifi network

Run localy

1 Install dependancies

open two terminals in the project folder

Terminal 1 server
cd Server
npm install

Terminal 2 client
cd client
npm install

2 Start the server

Terminal 1
cd Server
npm run dev

You should see
open console server listening on http 0 0 0 0 3001

3 Start the client

Terminal 2
cd client
npm run dev -- --host

Vite prints two urls

http localhost 5173 use this on the tv pc screen
http your computer ip 5173 use this on phones on the same wifi

4 Play

1 On the tv pc open http localhost 5173
2 Choose Screen
3 On each phone open http your computer ip 5173
4 Choose Phone enter the player name and room code then join
5 The first player is the host The host selects the game and starts it from the phone

Windows portable Node note

On the current developement machine Node is available as a portable install

C Users pc nodejs

If npm is not recognized in PowerShell use

env PATH C Users pc nodejs plus env PATH
npm cmd install
npm cmd run dev

On a normal machine with Node installed globaly plain npm works

Firewall

If phones cannot load the client url allow ports 5173 and 3001 in Windows Firewall

Run PowerShell as Administrator

New NetFirewallRule DisplayName Open Console Dev 5173 Direction Inbound Action Allow Protocol TCP LocalPort 5173 Profile Any
New NetFirewallRule DisplayName Open Console Dev 3001 Direction Inbound Action Allow Protocol TCP LocalPort 3001 Profile Any

Stop the app

In each terminal press

Ctrl C

If the processes remain see guide guide txt

Notes

All devices must be on the same wifi network
The screen never controls the game the phone does
The screen shows the room lobby and game display only
