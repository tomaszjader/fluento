const lessons=[
["W kawiarni","Good morning! What can I get you?",[
["Poproszę latte.","I'd like a latte, please."],["Czy macie mleko owsiane?","Do you have oat milk?"],["Na wynos, proszę.","To go, please."],["Ile płacę?","How much is that?"],["Czy mogę zapłacić kartą?","Can I pay by card?"]],
["What would you like to drink?","Any questions about the milk?","For here or to go?","That's everything. Ask me about the price.","It's four pounds. How would you like to pay?"],"Użyj „I'd like” przy zamawianiu. Zamień latte na herbatę i powiedz swoje zamówienie."],
["W hotelu","Welcome to the Riverside Hotel.",[
["Mam rezerwację.","I have a reservation."],["Czy śniadanie jest w cenie?","Is breakfast included?"],["Gdzie jest winda?","Where is the lift?"],["O której jest wymeldowanie?","What time is check-out?"],["Czy mogę zostawić tu torbę?","Can I leave my bag here?"]],
["How can I help you?","Here's your key. Any questions about breakfast?","Your room is on the third floor. What do you need to find?","Do you need to know when to leave tomorrow?","What would you like to do with your bag?"],"W pytaniach z „is” przesuń je przed podmiot. Zmień „Breakfast is included” w pytanie."],
["W drodze","Hello! Do you need some help?",[
["Szukam stacji.","I'm looking for the station."],["Czy to daleko?","Is it far?"],["Czy mogę tam dojść pieszo?","Can I walk there?"],["Którym autobusem mam pojechać?","Which bus should I take?"],["Gdzie mam wysiąść?","Where should I get off?"]],
["What are you looking for?","It's near the park. Ask about the distance.","It's about two miles. How do you want to get there?","The bus is faster. What do you need to know?","Take the number twelve. Any questions about the stop?"],"Po „should” użyj podstawowej formy czasownika. Zapytaj, gdzie należy poczekać."]]
const lines=[...lessons.flatMap(l=>l[2].map(c=>c[1])),...lessons.flatMap(l=>[l[1],...l[3]]),"ship","sheep","live","leave","Thanks! Have a great day!"]
