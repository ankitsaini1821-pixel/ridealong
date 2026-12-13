// Lightweight English → Hindi layer. Templates stay English; after each render the DOM is
// translated in place (text nodes + placeholder/aria-label/title). Unknown strings stay English.
const LANG_KEY='project-saath-lang';
let lang='en';
try{lang=localStorage.getItem(LANG_KEY)==='hi'?'hi':'en'}catch{}
export const getLang=()=>lang;
export function setLang(next){lang=next==='hi'?'hi':'en';try{localStorage.setItem(LANG_KEY,lang)}catch{}document.documentElement.lang=lang==='hi'?'hi':'en'}

const HI={
 // navigation & header
 'Find a ride':'राइड खोजें','My trips':'मेरी यात्राएँ','How it works':'कैसे काम करता है','Offer a ride':'राइड ऑफ़र करें','Sign in':'साइन इन','Account':'अकाउंट','Find':'खोजें','Ad-free preview':'विज्ञापन-मुक्त',
 'Same direction. Better company.':'एक ही रास्ता. बेहतर साथ.','About this preview':'इस प्रीव्यू के बारे में','Rewards wallet':'रिवॉर्ड वॉलेट','Launch plan':'लॉन्च प्लान',
 // home
 'A better way to go together':'साथ चलने का बेहतर तरीका','Where do you':'आपको कहाँ','want to go?':'जाना है?','Find a ride. Share the travel cost.':'राइड खोजें. किराया बाँटें.','Go together.':'साथ चलें.',
 'Listen to instructions':'निर्देश सुनें','Listen':'सुनें','From':'कहाँ से','To':'कहाँ तक','Travel date':'यात्रा की तारीख','People':'लोग','When?':'कब?','Today':'आज','Tomorrow':'कल',
 'Use current location':'मेरी लोकेशन इस्तेमाल करें','Include pickups within 40 km':'40 किमी के अंदर के पिकअप भी दिखाएँ',
 'Nearby distances are approximate, straight-line estimates. City lookup is limited in this preview.':'नज़दीकी दूरी अनुमानित (सीधी रेखा) है. इस प्रीव्यू में शहर सीमित हैं.',
 'Try a route':'ये रूट आज़माएँ','Your next ride starts here.':'आपकी अगली राइड यहीं से शुरू होती है.','Choose where you want to go, then tap Find a ride.':'कहाँ जाना है चुनें, फिर "राइड खोजें" दबाएँ.','Offer a ride instead':'इसके बजाय राइड ऑफ़र करें',
 'Popular routes':'लोकप्रिय रूट','Why people choose RideAlong':'लोग RideAlong क्यों चुनते हैं',
 'Cheaper than a cab':'कैब से सस्ता','Split fuel and tolls. Seat prices stay close to the bus fare.':'पेट्रोल और टोल बाँटें. सीट का दाम बस किराए के आसपास.',
 'Ladies-only rides':'सिर्फ़ महिलाओं की राइड','Women drivers can offer rides only for women passengers.':'महिला ड्राइवर सिर्फ़ महिला यात्रियों के लिए राइड दे सकती हैं.',
 'Share your trip':'अपनी यात्रा शेयर करें','Send driver, car and route to family on WhatsApp in one tap.':'ड्राइवर, गाड़ी और रूट एक टैप में WhatsApp पर परिवार को भेजें.',
 'Daily office commute':'रोज़ ऑफिस आना-जाना','Publish once, repeat for every weekday.':'एक बार डालें, हर वर्किंग डे के लिए दोहराएँ.',
 'Invite friends':'दोस्तों को बुलाएँ','Your invite code':'आपका इनवाइट कोड','Invite on WhatsApp':'WhatsApp पर बुलाएँ','Copy code':'कोड कॉपी करें',
 'More people on RideAlong means more rides on your route.':'RideAlong पर ज़्यादा लोग = आपके रूट पर ज़्यादा राइड.',
 'Install RideAlong':'RideAlong इंस्टॉल करें','Add to home screen for one-tap access. Works on slow networks.':'होम स्क्रीन पर जोड़ें. धीमे नेटवर्क पर भी चलता है.','Install app':'ऐप इंस्टॉल करें','Not now':'अभी नहीं',
 // results
 'Edit search':'खोज बदलें','Choose your ride':'अपनी राइड चुनें','Earliest departure':'सबसे पहले निकलने वाली','Lowest price':'सबसे कम किराया',
 'All rides':'सभी राइड','AC comfort':'AC','2+ seats available':'2+ सीटें','Ladies only':'सिर्फ़ महिलाएँ','Instant booking':'तुरंत बुकिंग','Driver approval':'ड्राइवर की मंज़ूरी',
 'per person':'प्रति व्यक्ति','See ride details':'राइड देखें','Sample ride':'सैंपल राइड','Your local listing':'आपकी लिस्टिंग','Local preview profile':'लोकल प्रोफ़ाइल',
 'Verified driver':'वेरिफ़ाइड ड्राइवर','Not verified':'वेरिफ़ाइड नहीं','No smoking':'धूम्रपान नहीं',
 'No rides on this route yet':'इस रूट पर अभी कोई राइड नहीं','Offer the first ride':'पहली राइड ऑफ़र करें','Show sample rides':'सैंपल राइड दिखाएँ',
 'Alert me when a ride is posted':'राइड आने पर मुझे बताएँ','Get ride alerts':'राइड अलर्ट पाएँ',
 '10% cashback, up to ₹20':'10% कैशबैक, ₹20 तक','See offer':'ऑफ़र देखें','Share':'शेयर','Share ride':'राइड शेयर करें',
 // details
 'A seat on your next journey.':'आपकी अगली यात्रा की सीट.','AC available':'AC है','Non-AC':'बिना AC','Ask for a lower price':'कम किराया माँगें','Send price offer':'प्राइस ऑफ़र भेजें',
 'Book at listed price':'तय किराए पर बुक करें','Request a seat':'सीट रिक्वेस्ट करें','Request seats':'सीटें रिक्वेस्ट करें','Use your demo credits':'अपने डेमो क्रेडिट इस्तेमाल करें','No discount':'कोई छूट नहीं',
 'I confirm I am a woman traveller.':'मैं पुष्टि करती हूँ कि मैं महिला यात्री हूँ.','This ride is for women passengers only.':'यह राइड सिर्फ़ महिला यात्रियों के लिए है.',
 // publish
 'Offer your spare seats':'अपनी खाली सीटें ऑफ़र करें','Where are you driving?':'आप कहाँ जा रहे हैं?','Your name and car are already saved. Just add this journey.':'आपका नाम और गाड़ी सेव है. बस यात्रा जोड़ें.',
 'Edit profile':'प्रोफ़ाइल बदलें','Where and when?':'कहाँ और कब?','Seats and price':'सीटें और किराया','Next':'आगे','Back':'पीछे','Publish ride':'राइड पब्लिश करें',
 'Date':'तारीख','Departure time':'निकलने का समय','How many seats are free?':'कितनी सीटें खाली हैं?','Your price per person (₹)':'प्रति व्यक्ति किराया (₹)',
 'How should bookings work?':'बुकिंग कैसे हो?','Pickup point (optional)':'पिकअप पॉइंट (वैकल्पिक)','Drop-off point (optional)':'ड्रॉप पॉइंट (वैकल्पिक)','Notes (optional)':'नोट्स (वैकल्पिक)',
 'Repeat this ride':'यह राइड दोहराएँ','Just this date':'सिर्फ़ इस तारीख','Every weekday · 1 week':'हर वर्किंग डे · 1 हफ़्ता','Every weekday · 2 weeks':'हर वर्किंग डे · 2 हफ़्ते','Every day · 7 days':'हर दिन · 7 दिन',
 'Who can book?':'कौन बुक कर सकता है?','Everyone':'सभी','Women passengers only':'सिर्फ़ महिला यात्री',
 'Instant booking — no approval needed':'तुरंत बुकिंग — मंज़ूरी की ज़रूरत नहीं','I approve each booking':'हर बुकिंग मैं मंज़ूर करूँगा/करूँगी',
 'Keep the ride budget-friendly':'राइड का किराया किफ़ायती रखें','Adjust the price per person':'प्रति व्यक्ति किराया बदलें','₹100 less':'₹100 कम','Same as bus':'बस जितना','₹150 more':'₹150 ज़्यादा','₹180 more':'₹180 ज़्यादा',
 // trips
 'All your plans, in one place':'आपकी सारी योजनाएँ, एक जगह','Your journeys, together.':'आपकी यात्राएँ.','Keep track of requests, accepted rides and the trips you offer.':'अपनी रिक्वेस्ट, कन्फ़र्म राइड और ऑफ़र की गई राइड देखें.',
 'View request':'रिक्वेस्ट देखें','View trip':'यात्रा देखें','Find a ride and send your first seat request.':'राइड खोजें और पहली सीट रिक्वेस्ट भेजें.','No plans yet. Plenty of possibilities.':'अभी कोई प्लान नहीं.',
 'Your impact so far':'अब तक का आपका असर','Trips completed':'पूरी यात्राएँ','Km shared':'साझा किमी','kg CO₂ saved':'किग्रा CO₂ बचाया','Saved vs solo cab':'अकेली कैब के मुकाबले बचत',
 'Awaiting driver':'ड्राइवर का इंतज़ार','Booking confirmed':'बुकिंग कन्फ़र्म','On the way':'रास्ते में','Trip completed':'यात्रा पूरी','Cancelled':'रद्द','Not accepted':'स्वीकार नहीं हुई',
 'Back to my trips':'मेरी यात्राओं पर वापस','Share trip with family':'परिवार को यात्रा भेजें','Send driver, car and route details on WhatsApp.':'ड्राइवर, गाड़ी और रूट की जानकारी WhatsApp पर भेजें.',
 'Pickup confirmation':'पिकअप की पुष्टि','Confirm pickup':'पिकअप कन्फ़र्म करें','Cancel trip':'यात्रा रद्द करें','Complete trip':'यात्रा पूरी करें','Leave a review':'रिव्यू दें','Edit your review':'रिव्यू बदलें',
 'Accept request':'रिक्वेस्ट स्वीकार करें','Decline booking':'बुकिंग अस्वीकार करें','Driver view':'ड्राइवर व्यू','Passenger view':'यात्री व्यू',
 'Passenger total':'यात्री का कुल','Platform fee':'प्लेटफ़ॉर्म फ़ीस',
 // account
 'Your ride alerts':'आपके राइड अलर्ट','Remove':'हटाएँ','No alerts yet. Search a route and tap "Get ride alerts".':'कोई अलर्ट नहीं. रूट खोजें और "राइड अलर्ट पाएँ" दबाएँ.',
 'Continue with Google':'Google से जारी रखें','Continue with Facebook':'Facebook से जारी रखें','Use mobile number':'मोबाइल नंबर इस्तेमाल करें','Driver verification':'ड्राइवर वेरिफ़िकेशन','Your name & car profile':'आपका नाम और गाड़ी',
 'Language':'भाषा','Continue with email':'ईमेल से जारी रखें','Sign in with email':'ईमेल से साइन इन करें',
 "We'll email you a 6-digit sign-in code.":'हम आपको 6 अंकों का साइन इन कोड ईमेल करेंगे।','Email address':'ईमेल पता','Send code':'कोड भेजें','Sending…':'भेज रहे हैं…',
 'Enter your code':'अपना कोड दर्ज करें','We sent a code to':'हमने इस पते पर कोड भेजा','6-digit code':'6 अंकों का कोड','Verify & sign in':'जाँचें और साइन इन करें','Verifying…':'जाँच रहे हैं…',
 "Check your spam folder if the code hasn't arrived.":'कोड नहीं मिला तो स्पैम फ़ोल्डर देखें।','Resend code':'कोड फिर से भेजें','Resend in 1 minute':'1 मिनट बाद फिर भेजें','Change email':'ईमेल बदलें',
 'Please wait a minute before requesting another code.':'दूसरा कोड माँगने से पहले एक मिनट रुकें।','That code is wrong or expired. Check the code or request a new one.':'कोड गलत है या उसकी समय सीमा खत्म हो गई है। कोड जाँचें या नया कोड माँगें।',
 'Email sign-in is unavailable for this address. Try Google sign-in.':'इस पते के लिए ईमेल साइन इन उपलब्ध नहीं है। Google से साइन इन करें।',
 '🛡️ Women Safety Shield':'🛡️ महिला सुरक्षा कवच','ON':'चालू','Starts at departure':'यात्रा शुरू होने पर चालू','Are you safe?':'क्या आप सुरक्षित हैं?','Safety check: are you safe?':'सुरक्षा जाँच: क्या आप सुरक्षित हैं?',
 "Yes, I'm safe":'हाँ, मैं सुरक्षित हूँ','No, I need help':'नहीं, मुझे मदद चाहिए','SOS · Emergency help':'SOS · आपातकालीन मदद','Your car has left the usual route.':'आपकी गाड़ी सामान्य रास्ते से हट गई है.','Your car has left the usual route. Are you safe?':'आपकी गाड़ी रास्ते से हट गई है. क्या आप सुरक्षित हैं?',
 'Route alert':'रूट अलर्ट','Safety check':'सुरक्षा जाँच','Help is on the way.':'मदद आ रही है.','We could not reach you.':'हम आप तक नहीं पहुँच सके.','RideAlong support has your trip, driver and last location, and will call you now.':'RideAlong सपोर्ट के पास आपकी यात्रा, ड्राइवर और आखिरी लोकेशन है. वे अभी आपको कॉल करेंगे.',
 'Cancel auto-call':'ऑटो-कॉल रद्द करें','Share live trip on WhatsApp':'WhatsApp पर लाइव यात्रा भेजें','RideAlong support has been alerted.':'RideAlong सपोर्ट को सूचना दे दी गई है.','Our team will call you. Call 112 if you are in danger.':'हमारी टीम आपको कॉल करेगी. खतरे में हों तो 112 पर कॉल करें.','Turn on safety alerts':'सुरक्षा अलर्ट चालू करें','💗 Women-friendly':'💗 महिलाओं के लिए सुरक्षित','Seats & safety':'सीट और सुरक्षा','No passengers yet':'अभी कोई यात्री नहीं','You will sit in the front seat.':'आप आगे की सीट पर बैठेंगी/बैठेंगे.','You will sit in the back seat.':'आप पीछे की सीट पर बैठेंगी/बैठेंगे.',
 'Choose your gender to see your seat. It is used only for women-safety seating.':'अपनी सीट देखने के लिए जेंडर चुनें. यह सिर्फ़ महिला-सुरक्षा सीटिंग के लिए है.','I am a woman':'मैं महिला हूँ','I am a man':'मैं पुरुष हूँ','Woman':'महिला','Man':'पुरुष','Free':'खाली','Driver':'ड्राइवर','You':'आप',
 'Women safety: 1 woman sits in front · 2+ women sit in the back · only 1 man may join a ride with women, and never in the back with them.':'महिला सुरक्षा: 1 महिला आगे बैठेगी · 2+ महिलाएँ पीछे बैठेंगी · महिलाओं वाली राइड में सिर्फ़ 1 पुरुष, और वह कभी पीछे उनके साथ नहीं.',
 'Gender (for women-safety seating)':'जेंडर (महिला-सुरक्षा सीटिंग के लिए)','Choose':'चुनें','Other':'अन्य','Assigned by RideAlong women-safety seating rules.':'RideAlong के महिला-सुरक्षा नियमों से तय.',
 "For women's safety, only 1 man can ride when a woman is on board.":'महिलाओं की सुरक्षा के लिए, जिस राइड में महिला हो उसमें सिर्फ़ 1 पुरुष जा सकता है.','The back row is full of women, so a man cannot join this ride.':'पीछे की सीटें महिलाओं से भरी हैं, इसलिए पुरुष यह राइड नहीं ले सकते.','Want more options on this route?':'इस रूट पर और विकल्प चाहिए?','Eligible pickup-travel receipt · first 10 completed rides':'पिकअप तक की यात्रा की रसीद · पहली 10 पूरी राइड',
 'Product preview: sample profiles, ratings and rides are fictional. Requests stay on this device. No real bookings or payments are made.':'प्रोडक्ट प्रीव्यू: सैंपल प्रोफ़ाइल, रेटिंग और राइड काल्पनिक हैं. कोई असली बुकिंग या पेमेंट नहीं होता.',
 'A good journey starts':'अच्छी यात्रा की शुरुआत','with a simple plan.':'आसान प्लान से.','Find your way':'अपना रास्ता चुनें','Request your seat':'सीट रिक्वेस्ट करें','Meet. Ride. Arrive.':'मिलें. चलें. पहुँचें.',
 'Pick a route, date and a seat that suits you.':'रूट, तारीख और अपनी सीट चुनें.','Your driver accepts before the trip is confirmed.':'ड्राइवर के स्वीकार करने पर यात्रा कन्फ़र्म होती है.','Track at T−30 minutes and confirm your pickup.':'निकलने से 30 मिनट पहले ट्रैक करें और पिकअप कन्फ़र्म करें.',
 'Your empty seats could':'आपकी खाली सीटें','make someone\'s day.':'किसी का दिन बना सकती हैं.','Already making the journey?':'पहले से जा रहे हैं?','Offer a seat and share the costs.':'सीट ऑफ़र करें और खर्च बाँटें.','No ads. Just your journey.':'कोई विज्ञापन नहीं. सिर्फ़ आपकी यात्रा.',
 'We\'re keeping the first version simple, calm and distraction-free.':'पहला वर्ज़न सरल और शांत रखा है.','Sample bus':'सैंपल बस','sample trips':'सैंपल यात्राएँ',
};
Object.assign(HI,{
 'Departed':'निकल चुकी','just now':'अभी','min ago':'मिनट पहले','This ride has departed.':'यह राइड निकल चुकी है।',
 'Booking is closed. If you booked it and are running late, call the driver from My trips.':'बुकिंग बंद है। अगर आपने बुक की थी और देर हो रही है, तो मेरी यात्राएँ से ड्राइवर को कॉल करें।',
 'Mobile number *':'मोबाइल नंबर *','Mobile number':'मोबाइल नंबर','Enter a valid 10-digit mobile number.':'सही 10 अंकों का मोबाइल नंबर डालें।',
 'Your number is shared only with the driver or passenger of a confirmed booking, so you can call each other.':'आपका नंबर सिर्फ़ कन्फ़र्म बुकिंग के ड्राइवर या यात्री को दिखता है, ताकि आप एक-दूसरे को कॉल कर सकें।',
 'Add your mobile number to continue':'आगे बढ़ने के लिए मोबाइल नंबर जोड़ें','Drivers and passengers need it to reach each other on the day of the ride.':'राइड वाले दिन ड्राइवर और यात्री को एक-दूसरे से संपर्क के लिए इसकी ज़रूरत है।',
 'Contact':'संपर्क करें','Call':'कॉल करें','driver':'ड्राइवर','passenger':'यात्री','Calling opens once the booking is confirmed.':'बुकिंग कन्फ़र्म होने पर कॉल कर सकेंगे।',
 'Loading messages…':'मैसेज लोड हो रहे हैं…','Write a message':'मैसेज लिखें','Send':'भेजें','No messages yet. Say hello!':'अभी कोई मैसेज नहीं। नमस्ते कहें!',
 'This person has not added a phone number yet. Send a message instead.':'इन्होंने अभी फ़ोन नंबर नहीं जोड़ा है। मैसेज भेजें।',
});
Object.assign(HI,{
 'Not uploaded':'अपलोड नहीं','Edit name':'नाम बदलें','Under review':'जाँच जारी','Approved':'स्वीकृत','Not approved':'स्वीकृत नहीं','Needs re-upload':'फिर से अपलोड करें',
 'Photo or PDF':'फ़ोटो या PDF','masked Aadhaar (only last 4 digits visible)':'मास्क्ड आधार (सिर्फ़ आखिरी 4 अंक दिखें)',
 'Name exactly as on the document':'डॉक्यूमेंट पर लिखा नाम (बिल्कुल वैसा ही)','Last 4 characters of the document number':'डॉक्यूमेंट नंबर के आखिरी 4 अक्षर/अंक',
 'Upload for review':'जाँच के लिए अपलोड करें','Uploading…':'अपलोड हो रहा है…','You have the Verified driver badge.':'आपके पास वेरिफ़ाइड ड्राइवर बैज है।',
 'How to get the Verified driver badge':'वेरिफ़ाइड ड्राइवर बैज कैसे मिलेगा','Upload your driving licence and Aadhaar.':'अपना ड्राइविंग लाइसेंस और आधार अपलोड करें।',
 'The name on both documents must match your account name:':'दोनों डॉक्यूमेंट पर नाम आपके अकाउंट के नाम से मिलना चाहिए:',
 'Our team checks the photos, usually within 24 hours.':'हमारी टीम आमतौर पर 24 घंटे में फ़ोटो जाँचती है।',
 'Documents are private. Only you and the RideAlong review team can see them.':'डॉक्यूमेंट निजी हैं। सिर्फ़ आप और RideAlong की जाँच टीम इन्हें देख सकती है।',
 '✓ Name matches your account':'✓ नाम आपके अकाउंट से मिलता है','✗ Name does not match your account name':'✗ नाम आपके अकाउंट के नाम से नहीं मिलता',
 'Uploaded. We will review it soon.':'अपलोड हो गया। हम जल्द जाँच करेंगे।',
});
Object.assign(HI,{
 'Opening RideAlong…':'RideAlong खुल रहा है…',
 'Going the':'क्या आप भी',
 'same way?':'उसी रास्ते जा रहे हैं?',
 'Share the ride and split the travel cost.':'साथ सफ़र करें और यात्रा का खर्च बाँटें।',
 'Sign in to RideAlong':'RideAlong में साइन इन करें',
 'Choose how you want to sign in.':'साइन इन का तरीका चुनें।',
 'Settings':'सेटिंग्स',
 'Signed in with Google':'Google से साइन इन किया है',
 'Personal details':'व्यक्तिगत जानकारी',
 'Name and seating preference':'नाम और सीट की जानकारी',
 'Name and contact information':'नाम और संपर्क की जानकारी',
 'Ride alerts':'राइड अलर्ट',
 'Safety':'सुरक्षा',
 'Invite friends':'दोस्तों को बुलाएँ',
 'Share RideAlong on WhatsApp':'WhatsApp पर RideAlong शेयर करें',
 'View your verification status':'अपने सत्यापन की स्थिति देखें',
 'Gender (optional)':'लिंग (ज़रूरी नहीं)',
 'Choose later':'बाद में चुनें',
 'Car, seats and price':'गाड़ी, सीटें और किराया',
 'Choose seats':'सीटें चुनें',
 'Save changes':'बदलाव सेव करें',
 'Add your route and the seats you want to offer.':'अपना रास्ता और उपलब्ध सीटें जोड़ें।',
 'We’ll remember your car details for your next ride.':'अगली राइड के लिए आपकी गाड़ी की जानकारी सेव रहेगी।',
});
Object.assign(HI,{
 'Where are you going?':'आप कहाँ जा रहे हैं?',
 'Find a seat with someone heading your way.':'अपने रास्ते पर जा रहे किसी यात्री के साथ सीट खोजें।',
 'Pickup city':'पिकअप शहर',
 'Destination city':'गंतव्य शहर',
 'Passengers':'यात्री',
 'Nearby pickups':'पास के पिकअप',
 'Within 40 km':'40 किमी के अंदर',
 'Includes pickups within 40 km':'40 किमी के अंदर के पिकअप शामिल हैं',
 'Search this route':'इस रास्ते पर खोजें',
 'Finding rides…':'राइड खोज रहे हैं…',
 'Could not load rides. Try again.':'राइड नहीं मिल पाईं। फिर कोशिश करें।',
 'No rides for this search':'इस खोज के लिए राइड नहीं मिली',
 'No rides match these filters':'इन फ़िल्टरों से कोई राइड नहीं मिली',
 'Show all rides':'सभी राइड दिखाएँ',
 'Want more rides on this route?':'इस रास्ते पर और राइड चाहिए?',
 'Pickup city set from your location.':'आपकी लोकेशन से पिकअप शहर चुना गया।',
});
const HI_PATTERNS=[
 [/^(\d+) seats? available$/,(_,n)=>`${n} सीट उपलब्ध`],
 [/^(\d+) seats? left$/,(_,n)=>`${n} सीट बची`],
 [/^(\d+) (person|people)$/,(_,n)=>`${n} व्यक्ति`],
 [/^(\d+) rides? · (.+) to (.+) · (.+)$/,(_,n,a,b,d)=>`${n} राइड · ${a} से ${b} · ${d}`],
 [/^From (.+?) · (.+?) · (\d+) (person|people)(.*)$/,(_,c,d,n,_p,rest)=>`${c} से · ${d} · ${n} व्यक्ति${rest.replace(' · Pickups within 40 km',' · 40 किमी के अंदर पिकअप')}`],
 [/^Pickup( area)? approx\. ([\d.]+) km away · (straight line|city estimate)$/,(_,a,k)=>`पिकअप लगभग ${k} किमी दूर`],
 [/^Sample bus (.+)$/,(_,v)=>`सैंपल बस ${v}`],
 [/^Your seat: Front, next to the driver$/,()=>'आपकी सीट: आगे, ड्राइवर के पास'],[/^Your seat: Back row$/,()=>'आपकी सीट: पीछे'],
 [/^(?:(\d+) wom[ae]n)?(?: · )?(?:(\d+) m[ae]n)? on board$/,(_,w,m)=>[w&&`${w} महिला`,m&&`${m} पुरुष`].filter(Boolean).join(' · ')+' सवार'],
 [/^📞 Call (\d+) now$/,(_,n)=>`📞 अभी ${n} पर कॉल करें`],[/^Calling (\d+) in (\d+)…$/,(_,n,k)=>`${k} सेकंड में ${n} पर कॉल…`],
 [/^Rides to (.+)$/,(_,c)=>`${c} के लिए राइड`],
 [/^My requests \((\d+)\)$/,(_,n)=>`मेरी रिक्वेस्ट (${n})`],
 [/^Rides I offer \((\d+)\)$/,(_,n)=>`मेरी ऑफ़र की राइड (${n})`],
 [/^Step (\d) of (\d)$/,(_,a,b)=>`चरण ${a} / ${b}`],
];
function tr(text){
 const key=text.trim();if(!key)return text;
 let out=HI[key];
 if(out===undefined){for(const [re,fn] of HI_PATTERNS){if(re.test(key)){out=key.replace(re,fn);break}}}
 return out===undefined?text:text.replace(key,out);
}
export function translate(root){
 if(lang!=='hi'||!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('script,style,svg,[data-no-tr]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){const next=tr(n.nodeValue);if(next!==n.nodeValue)n.nodeValue=next}
 root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>{for(const a of ['placeholder','aria-label','title']){const v=el.getAttribute(a);if(v){const next=tr(v);if(next!==v)el.setAttribute(a,next)}}});
 root.querySelectorAll('option').forEach(o=>{const next=tr(o.textContent);if(next!==o.textContent)o.textContent=next});
}
export const t=s=>lang==='hi'?tr(s):s;

// Spoken help in the chosen language.
export const SPEECH={
 find:{en:'First, enter the city you are leaving from. Next, enter the city you want to go to. Choose your travel date and number of people. Then tap Find a ride. Tap a ride to see the details.',hi:'पहले, वह शहर लिखिए जहाँ से आप निकल रहे हैं. फिर वह शहर लिखिए जहाँ जाना है. यात्रा की तारीख और लोगों की संख्या चुनिए. फिर राइड खोजें दबाइए. किसी राइड पर टैप करके पूरी जानकारी देखिए.'},
 publish:{en:'Choose where and when you are driving. Tap Next, then enter your car model, available seats and price. Tap Publish ride when you are ready.',hi:'चुनिए कि आप कहाँ और कब जा रहे हैं. आगे दबाइए. गाड़ी का मॉडल, खाली सीटें और किराया चुनिए. फिर राइड पब्लिश करें दबाइए.'},
 detail:{en:'First, the driver accepts the ride request. Location sharing opens thirty minutes before departure. At pickup time, the driver and passenger each confirm that pickup happened.',hi:'पहले ड्राइवर आपकी रिक्वेस्ट स्वीकार करेगा. निकलने से तीस मिनट पहले लोकेशन शेयरिंग शुरू हो सकती है. पिकअप के समय ड्राइवर और यात्री दोनों अलग-अलग पुष्टि करेंगे.'},
 trips:{en:'Your ride requests and rides you offer are shown here. Tap View trip to see the next step.',hi:'आपकी राइड रिक्वेस्ट और ऑफ़र की गई राइड यहाँ दिखती हैं. अगला कदम देखने के लिए यात्रा देखें दबाइए.'},
};
