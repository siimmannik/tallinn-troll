// What reads differently in a tram (see text.js).
export const rails={
 et:{demo:'Vaata, kuidas tramm ise sõidab',size:'Tramm',derailed:'Rööbastelt maas',replace:'Võta asendustramm',poles:'Liiv',horn:'Kell',gas:'Vedu',gap:'Rööpast',caf:'CAF Urbos, 31 m',
  kadriorg:'Vabaduse väljak – Kadriorg',tondi:'Tondi – Vabaduse väljak',bussijaam:'Vabaduse väljak – Bussijaam',lennujaam:'Bussijaam – Lennujaam',koplibalti:'Kopli – Balti jaam',baltibussi:'Balti jaam – Bussijaam',baltikadriorg:'Balti jaam – Kadriorg',baltilouna:'Balti jaam – Vana-Lõuna',
  micLines:['Vabanda hilinemise pärast','Vabanda järsu sõidu pärast','Palu liikuda trammi keskele','Selgita, miks seisame','Palu kinni hoida','Täna reisijaid'],
  driver:{2:['Palun liikuge trammi keskele, siis mahuvad kõik peale.','Please move down inside so that everyone can get on.'],6:['Lugupeetud reisijad, tramm kahjuks edasi ei sõida. Palun väljuge kõik.','Ladies and gentlemen, this tram cannot go on. Please get off, everyone.']},
  keys:'W vedu · S pidur · tühik hädapidur · E uksed · P liiv · C vaade · K mikrofon · H kell · V kojamehed · M heli · L peatused · Esc paus',
  m:{tip1:'Hoia W all, siis tramm võtab kohalt. Rööpad juhivad ise, sina jälgid kiirust. Pidurda varakult (S): pidurdusmaa on pikk',tip1Touch:'Hoia nuppu „Vedu“ all. Rööpad juhivad ise, sina jälgid kiirust. Pidurda varakult: pidurdusmaa on pikk',
   'tip-vihm':'Rööpad on märjad, rattad libisevad kergemini. Pidurda varem. Kojamehed: V, liiv: P','tip-lumi':'Rööpad on libedad! Anna vedu vähehaaval ja pidurda palju varem. Liiv (P) aitab. Kojamehed: V','tip-lorts':'Lörts rööbastel on libe. Pidurda palju varem, liiv (P) aitab. Kojamehed: V',
   skid:'Rattad libisevad! Anna järele või lisa liiva (P)',sand:'Liiv rööbastele','sand-on':'Liiv juba jookseb','sand-empty':'Liiv on otsas','gear-rail':'Tramm siin ei tagurda',
   'jolt-bend':'Liiga kiiresti kurvis',runner:'Keegi jookseb trammile! Kas ootad?',yield:'Ei lasknud jalakäijat üle tee',scare:'Inimesed hüppasid trammi eest ära! Anna kella (H)',person:'Inimene pääses napilt! Anna kella (H)',crash:'Kokkupõrge',derail:'Tramm jooksis kurvis rööbastelt maha'}},
 en:{demo:'Watch it drive itself',size:'Tram',derailed:'Off the rails',replace:'Take a replacement',poles:'Sand',horn:'Bell',gap:'From the rail',caf:'CAF Urbos, 31 m',kadriorg:'Vabaduse väljak – Kadriorg',tondi:'Tondi – Vabaduse väljak',bussijaam:'Vabaduse väljak – Bussijaam',lennujaam:'Bussijaam – Lennujaam',koplibalti:'Kopli – Balti jaam',baltibussi:'Balti jaam – Bussijaam',baltikadriorg:'Balti jaam – Kadriorg',baltilouna:'Balti jaam – Vana-Lõuna',
  keys:'W power · S brake · Space emergency brake · E doors · P sand · C view · K microphone · H bell · V wipers · M sound · L stops · Esc pause',
  m:{tip1:'Hold W to pull away. The rails do the steering, you mind the speed. Brake early (S): a tram takes long to stop',tip1Touch:'Hold “Power” to pull away. The rails do the steering, you mind the speed. Brake early: a tram takes long to stop',
   'tip-vihm':'The rails are wet and the wheels slip more easily. Brake earlier. Wipers: V, sand: P','tip-lumi':'The rails are slippery! Add power little by little and brake much earlier. Sand (P) helps. Wipers: V','tip-lorts':'Slush on the rails is slippery. Brake much earlier, sand (P) helps. Wipers: V',
   skid:'The wheels are slipping! Ease off or drop sand (P)',sand:'Sand on the rails','sand-on':'Sand is already running','sand-empty':'No sand left','gear-rail':'The tram does not reverse here',
   'jolt-bend':'Too fast in the bend',runner:'Somebody is running for the tram! Will you wait?',scare:'People jumped out of the way of the tram! Ring the bell (H)',person:'Somebody only just got away! Ring the bell (H)',derail:'The tram left the rails in the bend'}}
}
rails.en.driver=rails.et.driver
