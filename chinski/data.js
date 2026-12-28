const lessons=[
["W herbaciarni",null,[
["Poproszę zieloną herbatę.","我要一杯绿茶。","Wǒ yào yì bēi lǜchá."],
["Gorącą, proszę.","我要热的。","Wǒ yào rè de."],
["Bez cukru, dziękuję.","不要糖，谢谢。","Bú yào táng, xièxie."],
["Na wynos.","我带走。","Wǒ dài zǒu."],
["Czy mogę zapłacić telefonem?","可以用手机支付吗？","Kěyǐ yòng shǒujī zhīfù ma?"]],
[["您想喝什么？","Nín xiǎng hē shénme?","Czego się Pan napije?"],["热的还是冰的？","Rè de háishi bīng de?","Gorąca czy z lodem?"],["要糖吗？","Yào táng ma?","Z cukrem?"],["在这儿喝还是带走？","Zài zhèr hē háishi dài zǒu?","Na miejscu czy na wynos?"],["一共十二块。","Yígòng shí'èr kuài.","Razem dwanaście juanów."]],
"一杯 (yì bēi) oznacza jedną porcję napoju w kubku lub szklance. Zamów kawę 咖啡 (kāfēi) zamiast herbaty."],
["Poznajmy się",null,[
["Cześć!","你好！","Nǐ hǎo!"],["Mam na imię Tomek.","我叫托梅克。","Wǒ jiào Tuōméikè."],["Jestem z Polski.","我来自波兰。","Wǒ láizì Bōlán."],["Uczę się chińskiego.","我在学中文。","Wǒ zài xué Zhōngwén."],["Mnie też miło cię poznać.","我也很高兴认识你。","Wǒ yě hěn gāoxìng rènshi nǐ."]],
[["你好！","Nǐ hǎo!","Cześć!"],["你叫什么名字？","Nǐ jiào shénme míngzi?","Jak masz na imię?"],["你从哪里来？","Nǐ cóng nǎli lái?","Skąd jesteś?"],["你在学什么？","Nǐ zài xué shénme?","Czego się uczysz?"],["很高兴认识你！","Hěn gāoxìng rènshi nǐ!","Miło cię poznać!"]],
"我叫 (wǒ jiào) wprowadza imię. Przedstaw się, a potem powiedz, skąd jesteś."],
["W taksówce",null,[
["Proszę na dworzec kolejowy.","请去火车站。","Qǐng qù huǒchēzhàn."],["Tak, na dworzec południowy.","对，去南站。","Duì, qù Nánzhàn."],["Ile czasu to zajmie?","要多久？","Yào duōjiǔ?"],["Proszę zatrzymać się tutaj.","请在这里停车。","Qǐng zài zhèlǐ tíngchē."],["Ile płacę?","多少钱？","Duōshao qián?"]],
[["您去哪儿？","Nín qù nǎr?","Dokąd jedziemy?"],["去南站吗？","Qù Nánzhàn ma?","Na dworzec południowy?"],["现在有点堵车。","Xiànzài yǒudiǎn dǔchē.","Teraz są małe korki."],["您在哪儿下车？","Nín zài nǎr xià chē?","Gdzie Pan wysiada?"],["到了。","Dào le.","Jesteśmy na miejscu."]],
"请 (qǐng) przed czasownikiem tworzy uprzejmą prośbę. Poproś o kurs na lotnisko 机场 (jīchǎng)."]]
const tones=[['妈','mā','mama'],['麻','má','konopie'],['马','mǎ','koń'],['骂','mà','besztać']]
const lines=[...lessons.flatMap(l=>l[2].map(c=>c[1])),...lessons.flatMap(l=>l[3].map(q=>q[0])),...tones.map(t=>t[0])]
