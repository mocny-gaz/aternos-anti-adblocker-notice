# aternos-debloat

adblocker filter list to make aternos.org **look clean** *(remove unnecessary ads placeholders and widgets)*, works best with **uBO**

debloated aternos filter list:

https://raw.githubusercontent.com/mocny-gaz/aternos-debloat/refs/heads/main/debloat.txt

# NO red adblock overlay

user scripts to remove red adblock notice overlay, fix usability and lag/freeze. best used with **Tampermonkey**

### to **remove the overlay** use(adguard extra):

https://userscripts.adtidy.org/release/adguard-extra/1.0/adguard-extra.user.js

### IF the website is **unusable** use:

https://raw.githubusercontent.com/mocny-gaz/aternos-debloat/refs/heads/main/aternos-aak-fix.user.js

(to check if enabled type ```window.__ATERNOS_CONTINUE_STATE_FIX__()``` in web console)
### IF the website is **laggy** use:

https://raw.githubusercontent.com/mocny-gaz/aternos-debloat/refs/heads/main/aternos-runtime-guard.user.js

(to check if enabled type ```window.__ATERNOS_LOOP_GUARD_STATUS__()``` in web console)
### IF the website **freezes** use:

https://raw.githubusercontent.com/mocny-gaz/aternos-debloat/refs/heads/main/aternos-quest-request-suppressor.user.js

(to check if enabled type ```window.__ATERNOS_QUEST_AD_TOKEN_SUPPRESSOR__``` in web console)

# if there are any issues with my list or user scripts create an issue, (unless adguard extra)
