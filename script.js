/* =====================================================================
   Living ASCII Portrait — Production Edition
   - identical brightness & contrast when zoomed in, zoomed out, and across all screen sizes
   - pure #000000 background with clean rounded hair dome and zero sky bleed
   - directional cursor/touch flow interaction (no black hole / radial gap)
   - full-range pinch-to-zoom (mobile) and scroll-to-zoom (laptop)
   ===================================================================== */

const canvas = document.getElementById('asciiCanvas');
const ctx = canvas.getContext('2d', { alpha: false });

/* ---------------- SETTINGS ---------------- */
const IMAGE_SRC    = './ananya.jpeg';
const ROWS         = 245;     // base grid density
const GLYPH_ASPECT = 0.56;    // cell width / cell height
const GLYPH_MIN_PX = 3.4;     // minimum glyph height in CSS px for mobile parity
const REVEAL_MS    = 3200;    // top-down organic reveal duration
const ZOOM_RATE    = 7;       // zoom smoothing speed
const START_ZOOMED = true;    // opens zoomed on the face
const ZOOM_MAX     = 2.15;    // desktop zoom level
const ZOOM_MIN     = 1.65;    // mobile zoom level
const PUSH_IN      = 0.14;    // slow intro push-in
const FACE         = { x: 0.455, y: 0.345 };
const CURSOR_R     = 64;      // interaction radius in screen CSS px
const FLOW_STRENGTH = 0.42;   // directional sway strength (0 = off, never opens a hole)
/* ------------------------------------------ */

const RAMP = ' .\'`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';
const NR = RAMP.length;
const FONT_FAMILY = 'Consolas, Menlo, "SF Mono", "DejaVu Sans Mono", "Liberation Mono", "Courier New", monospace';

// Subject signed-distance field mask (112 x 199) for ananya.jpeg
const MASK_W = 112, MASK_H = 199, SDF_R = 120;
const MASK_B64 = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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nKSstLzEzNTc5Oz0/P//////////+PDp4dnRycG4sKigmJCHf3duZl5WTUU9NS0kHBQMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcQGCEpMjpCS1NcZGx1fYWOlp6mrra/x8/X3+fv9/////////////vz6+Pb08vDu7OqopqSioF5cWhgWFBIPzcvJx8WDgYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJERoiKzM8RE1VXWZud3+IkJigqbG5wcnR2eHp8vr////////////+9u7m3tbOxb21raWclIyEe3NrYlpSSkI5MSkhGREIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCxMcJCw1PUZOV19ocHmBipKao6uzu8PM1Nzk7PT8//////////////nw6ODY0Mi/t6+nn5aOhn11bWVcVExEPDQrIxsTCwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwVHSYuNz9IUFlhanJ6g4yUnKWttb7Gztbe5u73///////////////78+vi2tLKwrmxqaGZkIiAd29nX1dORj42LiYdFQ0FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYOFx8nMDhBSVJaY2t0fIWNlp6nr7fAyNDY4enx+f///////////////fXt5d3UzMS8tKujm5OLgnpxaWFZUUlAODAoIBgQBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHEBghKTI6Q0tUXGRtdX6Hj5igqLG5wsrS2+Pr8/v////////////////37+ff187GvraupZ2VjYR8dGxjW1NLQzsyKiIaEgoCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCRIaIyszPERNVV5mb3eAiJGZoqqzu8TM1N3l7fb+////////////////+vHp4dnRyMC4sKifl4+HfnZuZl5VTUU9NS0lHBQMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgsTHCQtNT5GT1dfaHB5gYqTm6OstL3Fztbf5+/4//////////////////z07OPb08vDurKqopqRiYF4cGhgWFBHPzcvJx8XDgYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMFR0mLjc/SFBZYWpye4OMlJ2lrra/x9DY4Onx+v/////////////////+9u7m3dXNxb20rKSclIyDe3NqYlpSSkI6MSkhGREJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGDhcfKDA5QUpSWmNrdHyFjpaep6+4wMnR2uLr8/z///////////////////jw6ODXz8e/t6+mnpaOhn11bWVdVExEPDQsIxsTCwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABxAYISkyOkNLVFxlbXZ+h4+YoKmxusLK09vk7PX9///////////////////78uri2tLJwbmxqaGYkIiAd29nX1dPRj42LiYeFQ0FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkRGiIrMzxETVVeZm93gImRmaKqs7vEzNXd5u73/////////////////////fXs5NzUzMS7s6ujm5OLgnpyaWFZUUlBODAoIBgPBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIKExskLDU9Rk5XX2hweYKKk5ukrLW9xc7W3+fw+P/////////////////////37+fe1s7GvraupZ2VjYV8dGxkW1NLQzsyKiIaEgkBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDBUdJi43P0hQWGFpcnqDjJSdpa62v8fQ2OHp8vr/////////////////////+fHp4dnQyMC4sKigl4+Hf3ZuZl5WTUU9NSwkHBQMAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQ4WHycwOEFJUlpja3R8hY2WnqevuMDJ0dri6/P8//////////////////////zz6+Pb08vDurKqopqSiYF5cGhgWFBHPzcvJx4WDgYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcPGCApMTpCS1NcZG11foaPl6CosbnCytPb5Oz1/f/////////////////////+9u7m3dXNxb21rKSclIyDe3NqYlpSSkE5MSkhGBAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIERkiKjM7RExVXWZud3+IkJmhqrK7w8zU3eXu9v////////////////////////jw6ODYz8e/t6+nnpaOhn11bWRcVExEOzMrIxsSCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABChIbIyw0PUVOVl9ncHiBiZKao6u0vMXN1t7n7/j////////////////////////78uri2tLKwbmxqaGYkIiAd29nX1ZORj42LSUdFQ0EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwsUHCUtNj5HT1hgaXF6gouTnKSttb7Gz9fg6PH5/////////////////////////fXt5NzUzMS8s6ujm5OKgnpxaWFZUEhAODAnHxcPBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQNFR4mLzdASFFZYmpze4SNlZ6mrre/yNDZ4ery+//////////////////////////37+ff1s7GvratpZ2VjYR8c2tjW1NKQjoyKiIZEQkBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGDhcfKDA5QUpSW2NsdH2GjpefqLC5wcrS2+Ps9Pz/////////////////////////+fHp4dnQyMC4sKefl4+HfnZuZV1VTUU8NCwkHBQMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABxAYISkyOkNLVFxlbXZ+h5CYoamyusPL1Nzl7fb+//////////////////////////z06+Pb08vCurKqopmRiYB4cGhfV09HPzcvJx8XDwcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQkSGiMrNDxFTVZeZ293gImRmqKrs7zEzdXe5u/3///////////////////////////+9u7l3dXNxby0rKSck4uDenJqYlpRSUE5MSkhGREJAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAILExwkLTU+Rk9XYGhxeYKKk5ukrLW9xs7X3+jw+f////////////////////////////jw6N/Xz8e/tq6mnpaNhX10bGRcVExEPDQsJBwUDQcBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDRUdJi43P0hQWWFqcnuDjJSdpa62v8fQ2OHp8vr////////////////////////////68uri2tHJwbmwqKCYkIh/d29nX1dPRz83LycfGBINBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABg8XHygwOUFKUltjbHR9hY6Wn6ewuMHJ0trj6/T8/////////////////////////////fTs5NzUy8O7s6uimpKKgnlxaWFZUUlBOTIqJB4ZEw4IAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgkRGSEqMjpDS1RcZW12foePmKCpsbrCy9Pc5O31/v/////////////////////////////37ube1s7FvbWtpZ2VjYR8dGxkXFRMRDw1LyokHxoUDggBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYNFBwkLDQ8RU1VXmZvd4CJkZqiq7O7xMzV3ebu9///////////////////////////////+fHo4NjQyMC4r6efl4+Hf3dvZ19XT0dAOzUwKyYgGhQNBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMKERkgJy82PkdPV2BocXmCipObpKy1vcbO19/o8Pn///////////////////////////////vz6+Pa0srCurKqopqSioJ5cWlhWlJLRkE8NzIsJiAZEgwFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHDxYdJCsyOkFJUVlianJ7g4yUnaWutr/H0Njh6fL6///////////////////////////////99e3l3dXNxb21raWdlY2EfHRsZF1WUU1IQz44MiwlHhcRCgMAAAAAAAAAAAAAAAAAAAAAAAAAAAADCxIaISkwNz5FTFRcZGx0fYWOlp+nsLjBydLa4uvz/P////////////////////////////////jv59/Xz8e/t6+nn5ePh393b2hhXFhUT0lEPjcxKiMcFQ4HAAAAAAAAAAAAAAAAAAAAAAAAAAACBw4VHSUtNDtCSVFYX2dudn+HkJigqbG6wsvT3OTt9f7////////////////////////////////68uri2tLKwrqyqqKakoqCenNsZ2NfW1VQSkM9Ni8oIRoSCwQAAAAAAAAAAAAAAAAAAAAAAAAECA0SGSAoMDg/R05VXGNqcnmBipKaoquzu8TM1d3m7vf//////////////////////////////////fXt5d3VzcW9ta2lnZWNhn53cm5qZmFcVk9JQjs0LCUeFg8IAgAAAAAAAAAAAAAAAAAAAAMHCxAUGB0kKzM7Q0pSWWFob3Z9hY2UnKSttb3Gztff6PD5///////////////////////////////////37+ff18/Hv7iwqKCZkYqDfXl1cm1nYVtUTUY/ODApIRoUDgkDAAAAAAAAAAAAAAAAAQUKDhIXGx8kKS82PUVNVV1lbHN6gomQmJ+nr7e/yNDY4eny+v//////////////////////////////////+vLq4trSysK6s6uknZaPiYWBfXlzbWdgWVJKQzs0LCUfGhQPCgQAAAAAAAAAAAAAAAgMERUaHiImKy80OkBIUFhgaHB3f4aOlZyjqrK6wsrS2uPr8/z///////////////////////////////////317eXd1c3FvravqKGblZCMiYV/eXNsZF1VTkY/NzErJiAbFhALBQAAAAAAAAAAAAAPExccISUpLjI2Oz9FS1NbY2tze4OKkpmgp662vcXM1Nzl7fX+////////////////////////////////////9+/o4NjRycK7tK2noZyXlJCLhX53cGhgWVFKQzw3MiwnIhwXEQwGAAAAAAAAAAAAFhkeIygsMTU5PUJGS1BWXmVtdX6GjpadpayzusHI0Nff5+/3//////////////////////////////////////ry6+Pc1M3GwLmzraejn5uXkYqDe3NrZFxVTkhDPTgzLigjHRcSDAcBAAAAAAAAABwgJSovMzg8QEVJTVFWW2FocHiAiZGZoaiwt77GzdTb4ury+v/////////////////////////////////////99u7n4NnSy8W/ubOuqqainJaOhn52b2dgWlRPSUQ/OTQuKSMeGBMNBwIAAAAAAAAjJywxNjs/Q0hMUFRZXWJnbXR7g4uTm6Ors7vDytHY3+bu9f3///////////////////////////////////////rz7OXe19HKxb+6tbGtqKGZkYqCenJsZWBaVVBLRUA6NS8qJB4ZEw4IAgAAAAAAKS0zOD1CRktPU1dcYGRobXJ4f4eOlp6mrra+xs7V3eTr8vn////////////////////////////////////////++PHq493W0MvGwby4s6yknJWNhX53cWxmYVxXUUxGQTs2MColHxoUDgkDAAAAAC8zOT5ESU1SVlpeY2drcHR5foSLkpmhqbG5wcnR2eDo7/b+//////////////////////////////////////////327+ni3NfSzcjDvbevp6CYkYqDfXhybWhiXVhSTUdBPDYxKyUgGhUPCQMAAAA1OT9FSk9UWV1hZmpuc3d7gIWKkJeepay0u8PL09vj6/P7////////////////////////////////////////////+/Tu6OPe2dPOyMG6squknZaQiYR+eXRuaWReWVNNSEI9NzEsJiEbFQ8JAwAAOj9FS1FWW2BkaW1xdXp+g4eMkZaco6mwt7/Gztbe5u72/v/////////////////////////////////////////////69O/q5N/a08zFvravqKKblZCKhYB6dW9qZF9ZVE5IQz04MiwnIRsVDwgCAD9ES1FXXWJnbHB0eH2BhoqOk5idoqiutbzDytHZ4enx+f////////////////////////////////////////////////v18Ovl39fQycK7tK6noZyWkYyHgXt2cGtlYFpUT0lEPjgzLSchGxQNBwJESVBWXWNpbnN3fICEiY2Rlpqeo6iutLrByM/W3eTs8/v//////////////////////////////////////////////////Pfx6uPc1c7HwLmzraiinZiSjYiCfHdxa2ZgW1VPSkQ/OTMtJyAZEwwHR01UW2Jpb3R6foOHjJCUmJ2hpqqvtLrAxs3U2uHo7/f+///////////////////////////////////////////////////89e7n4NnTzMW/ubOuqaSemZSOiYN9d3JsZ2FbVlBLRT85MiwlHhgRDEpQWF9nbnV7gYaKj5OXm6CkqK2xtrvAxszS2d/m7fT7//////////////////////////////////////////////////////rz7OXf2NHLxb+6ta+qpaCalY+JhH54cm1nYlxWUUtFPjgxKiMcFRBMUlpianJ5gYeNkZaanqOnq6+0uL3Cx8zS2N7l6/L5////////////////////////////////////////////////////////+PHq5N3X0cvGwbu2saumoJuVkIqEf3lzbmhiXVdRSkQ9Ni8oIBkTTVNcZGx1fYWMk5idoaaqrrK3u7/Eyc7T2N7j6vH3/v////////////////////////////////////////////////////////328Onj3dfSzMfCvbeyrKehnJaQi4V/enRuaGNcVlBJQjszKyQcFk9VXWZud3+IkJeepKitsbW6vsLGy9DV2t/k6e/2/P///////////////////////////////////////////////////////////PXv6ePe2NPOycO+uLOtqKKcl5GMhoB6dG5oYltUTUY+Ni4mHhhPVl5mb3iAiZGaoqmvtLi8wcXJztLX2+Dl6/D1+//////////////////////////////////////////////////////////////79e/q5N/a1c/KxL+5s66oo52XkoyHgXp0bmdgWFFJQTkwKB8ZUFZfZ3B4gYqSm6Ors7m/xMjM0dXZ3uLn7PH3/P////////////////////////////////////////////////////////////////v18Ovm4NvW0MvFv7q0r6mjnpiTjYeAenJrY1xTS0M6MikhG1FXX2hweYGKk5ukrLW9xMrP09jc4OXp7vP4/f///////////////////////////////////////////////////////////////////Pfy7Ofh3NbRy8bAurWvqqSemZOMhX52bmZeVU1FPDQrIx1RV2BocXmCi5OcpK21vsbO1Nrf4+fs8PX6///////////////////////////////////////////////////////////////////////++PPt6OLd19LMxsG7trCqpZ+YkYmBeXBoX1dORj41LSQeUVhgaHF6gouUnKWttr7Hz9fe5erv8/f8///////////////////////////////////////////////////////////////////////////59O7p493Y0s3Hwby2sKqjnJSLg3pyaWFYUEc/Ni4lH1JYYGlxeoOMlJ2lrra/x9DY4Ojv9fr+//////////////////////////////////////////////////////////////////////////////r17+nk3tnTzcjCvLWtpZ2VjIR7cmlhWFBHPzYuJh9SWWFpcnuDjJWdpq63v8jQ2eHq8vn/////////////////////////////////////////////////////////////////////////////////+/Xw6uTf2dPNxr+3rqaelYyEe3JqYVlQSD83LiYgU1lhanJ7hI2Vnqavt8DI0dni6vP7///////////////////////////////////////////////////////////////////////////////////89vDr5d7X0Mi/t6+mnpWNhHtyamFZUEg/Ny4mIFNaYmpzfISNlp6nr7jAydHa4uvz/P////////////////////////////////////////////////////////////////////////////////////z27+jh2dDIwLevpp6VjYR7cmphWVBIPzcuJiBUWmJrc3yFjpafp7C4wMnR2uLr8/z/////////////////////////////////////////////////////////////////////////////////////+vLq4dnRyMC3r6aelY2Ee3JqYVlQSD83LiYgVFpja3R8hY6Wn6ewuMHJ0trj6/T8//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFVbY2x0fYaOl5+osLnBytLb4+z0/f/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBVW2RsdX2Gj5egqLG5wsrT2+Ts9f3/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgVlxkbXV+h4+YoKmxusLL09zk7fX+//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFZcZW12foeQmKGpsrrDy9Tc5e32/v/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBXXWVtdn+IkJmhqrK7w8zU3eXu9v//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgV11lbnZ/iJGZoqqzu8TM1d3m7vf///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFdeZm53gImRmqKrs7zEzdXe5u/3///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBYXmZvd4CJkpqjq7S8xc3W3ufv+P//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgWF5nb3iBiZKbo6y0vcXO1t/n8Pj///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFlfZ3B4gYqTm6Sstb3Gztff6PD5///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBZX2hweYKKk5ukrLW9xs7X3+jw+f//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgWmBocXmCi5ScpK21vsbP1+Do8fn///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFpgaXF6g4uUnKWttr7Hz9jg6fH6///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBbYWlyeoOMlJ2lrra/x9DY4eny+v//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgW2FpcnuEjJWdpq63v8jQ2eHq8vv///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFtianJ7hI2Vnqavt8DI0dni6vP7///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBcYmpzfIWNlp6nr7jAydHa4uvz/P//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgXGNrc3yFjpafp7C4wcnS2uPr9Pz///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIF1ja3R9ho6Xn6iwucHK0tvj7PT9///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBdY2x0fYaPl6CosbnCytPb5Oz1/f//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgXmRsdX6Gj5igqbG6wsvT3OTt9f7///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIF5kbXV+h5CYoamxusLL09zk7fX+///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBfZW12foeQmKGpsrrDy9Tc5e32/v//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgX2Vudn+IkJmhqrK7w8zU3eXu9v////////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIGBmbnd/iJGZoqqzu8TM1d3m7vf////////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBgZm93gImRmqKrs7zEzdXe5u/3////////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgYGZvd4CJkpqjq7S8xc3W3ufv+P////////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIGFnb3iBiZKao6u0vMXN1t7n7/j////////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBhZ294gYqSm6OstL3Fztbf5+/4////////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgYGdveICJkpqjq7S8xc3W3ufv+P////////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIGBmb3eAiZKao6u0vMXN1t7n7/j////////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBgZm53gImRmqKrs7zEzdXe5u/3////////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgX2Zudn+IkZmiqrO7xMzV3ebu9/////////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIF9lbnZ/iJCZoaqyu8PM1N3l7vb////////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBfZW12foeQmKGpsrrDy9Tc5e32/v//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgXmRtdX6Hj5igqbG6wsvT3OTt9f7///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIF5kbHV+ho+YoKixucLK09vk7PX9///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBdY2x0fYaPl6CosbnCytPb4+z0/f//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgXWNrdH2FjpefqLC5wcrS2+Ps9P3///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFxja3N8hY6Wn6ewuMHJ0trj6/T8///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBcYmpzfIWNlp6nr7jAydHa4uvz/P//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgXGJqc3uEjZWepq+3wMjR2eLq8/v///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFthanJ7hIyVnaaut7/I0Nnh6vL7///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBbYWlyeoOMlJ2lrra/x9DY4eny+v//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgWmBpcXqDi5Scpa22vsfP2ODp8fr///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFpgaHF5gouUnKWttr7Hz9jg6fH6///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBZYGhweYKLk5ykrbW+xs/X4Ojx+f//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgWV9ncHiBipObpKy1vcbO19/o8Pn///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFhfZ294gYqSm6OstL3Fztbf5/D4///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBYXmZveICJkpqjq7S8xc3W3ufv+P//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgWF5mb3eAiZGaoquzvMTN1d7m7/f///////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFddZm53gIiRmaKqs7vEzNXd5u73///////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBXXWVudn+IkZmiqrO7xMzU3eXu9v//////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgVlxlbXZ/h5CZoaqyu8PM1N3l7vb+//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFZcZG11foeQmKGpsrrDy9Tc5e32/v/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBVXGRsdX6Hj5igqbG6wsvT3OTt9f7/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgVVtjbHR9ho+XoKixucLK09vk7PX9//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFVbY2x0fYaOl5+osLnBytLb4+z0/f/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBUWmNrdHyFjpafp7C4wcnS2uPr9Pz/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgVFpia3N8hY2WnqevuMDJ0dri6/P8//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFNZYmpze4SNlp6nr7jAydHa4uvz+//////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBTWWFqcnuEjZWepq+3wMjR2eLq8/v/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgUllhaXJ7g4yVnaaut7/I0Nnh6vL7//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFJYYGlxeoOMlJ2lrra/x9DY4eny+v/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBRWGBocXqCi5Scpa22vsfP2ODp8fr/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgUVdgaHF5gouTnKSttb7Gz9fg6PH5//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIFFXX2hweYKKk5ukrLW9xs7X3+jw+f/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBQVl9ncHiBipObpKy1vcbO19/n8Pj/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgUFZeZ294gYmSm6OstL3Fztbf5+/4//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIE9WXmZvd4CJkpqjq7S8xc3W3ufv+P/////////////////////////////////////////////////////////////////////////////////////78uri2dHIwLevpp6VjYR7cmphWVBIPzcuJiBPVV5mb3eAiZKao6u0vMXN1t7n7/j/////////////////////////////////////////////////////////////////////////////////////+/Lq4tnRyMC3r6aelY2Ee3JqYVlQSD83LiYgT1VeZm93gImSmqOrtLzFzdbe5+/4//////////////////////////////////////////////////////////////////////////////////////vy6uLZ0cjAt6+mnpWNhHtyamFZUEg/Ny4mIA==';

const params = new URLSearchParams(location.search);
const FREEZE = params.has('t') ? parseFloat(params.get('t')) * 1000 : null;

let W = 0, H = 0, dpr = 1;
let img = new Image(), imgReady = false;
let N = 0;
let CX, CY, CHI, AL, RT, OX, OY, VX, VY, FLAG;
const LV = 8;
let padC = 0, padR = 0, wCols = 0;
let cellAt, cols = 0, rows = 0, stepX = 0, stepY = 0, offsetX = 0, offsetY = 0;
let atlas = null; // Single unified high-DPI glyph atlas guarantees identical brightness at any zoom
let active = [];
let lastTs = 0;
let startTime = null;
const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, vx: 0, vy: 0, inside: false };
let ZIN = 2;
let zTarget = START_ZOOMED ? 1 : 0, zk = zTarget;

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- helpers ---------- */
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let s = 0, n = 0; const o = y * w;
    for (let x = 0; x <= r && x < w; x++) { s += src[o + x]; n++; }
    for (let x = 0; x < w; x++) {
      tmp[o + x] = s / n;
      const a = x - r, b = x + r + 1;
      if (a >= 0) { s -= src[o + a]; n--; }
      if (b < w) { s += src[o + b]; n++; }
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let y = 0; y <= r && y < h; y++) { s += tmp[y * w + x]; n++; }
    for (let y = 0; y < h; y++) {
      out[y * w + x] = s / n;
      const a = y - r, b = y + r + 1;
      if (a >= 0) { s -= tmp[a * w + x]; n--; }
      if (b < h) { s += tmp[b * w + x]; n++; }
    }
  }
  return out;
}

function decodeMask() {
  const bin = atob(MASK_B64), m = new Float32Array(MASK_W * MASK_H);
  for (let i = 0; i < m.length; i++) m[i] = (bin.charCodeAt(i) - 128) / 127 * SDF_R;
  return m;
}

function sampleMask(m, nx, ny) {
  const x = clamp(nx * MASK_W - 0.5, 0, MASK_W - 1.001), y = clamp(ny * MASK_H - 0.5, 0, MASK_H - 1.001);
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * MASK_W + x0;
  let sd = lerp(lerp(m[i], m[i + 1], fx), lerp(m[i + MASK_W], m[i + MASK_W + 1], fx), fy);

  // Smooth the narrow crown peak into a rounded hair dome and tighten 3px to prevent sky bleed
  if (ny < 0.46) {
    const crownDist = Math.hypot((nx - 0.456) / 0.165, (ny - 0.258) / 0.145);
    const domeCap = (1.0 - crownDist) * 44.0;
    const crownWeight = 1.0 - smooth(0.24, 0.46, ny);
    const tightened = Math.min(sd, lerp(sd, domeCap, 0.55)) - 3.2;
    sd = lerp(sd - 1.5, tightened, crownWeight);
  }
  return sd;
}

/* ---------- layout + grid ---------- */
function getVisibleSize() {
  if (window.visualViewport) {
    return {
      w: Math.round(window.visualViewport.width),
      h: Math.round(window.visualViewport.height)
    };
  }
  return { w: innerWidth, h: innerHeight };
}

function resize() {
  const vp = getVisibleSize();
  W = vp.w;
  H = vp.h;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (imgReady) build();
}

function scheduleResize() {
  clearTimeout(resize.t);
  resize.t = setTimeout(resize, 120);
}
addEventListener('resize', scheduleResize);
if (window.visualViewport) {
  visualViewport.addEventListener('resize', scheduleResize);
  visualViewport.addEventListener('scroll', scheduleResize);
}

function build() {
  const ia = img.naturalWidth / img.naturalHeight;
  let drawH = H, drawW = drawH * ia;
  if (drawW > W) { drawW = W; drawH = drawW / ia; }

  const rawSyPx = drawH * dpr / ROWS;
  const minSyPx = Math.round(GLYPH_MIN_PX * dpr);
  const syPx = Math.max(minSyPx, Math.round(rawSyPx));
  const sxPx = Math.max(2, Math.round(syPx * GLYPH_ASPECT));

  stepY = syPx / dpr;
  stepX = sxPx / dpr;
  rows = Math.round(drawH / stepY);
  cols = Math.round(drawW / stepX);
  offsetX = Math.round(((W - cols * stepX) / 2) * dpr) / dpr;
  offsetY = Math.round(((H - rows * stepY) / 2) * dpr) / dpr;

  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.imageSmoothingEnabled = true;
  o.imageSmoothingQuality = 'high';
  o.drawImage(img, 0, 0, cols, rows);
  const px = o.getImageData(0, 0, cols, rows).data;

  const g = new Float32Array(cols * rows);
  for (let i = 0; i < g.length; i++) {
    g[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
  }

  // Normalized blur radii relative to grid size so contrast is identical on phone & laptop
  const fine = boxBlur(g, cols, rows, Math.max(2, Math.round(cols * 0.03)));
  const broad = boxBlur(g, cols, rows, Math.max(4, Math.round(cols * 0.09)));

  const useMask = Math.abs(ia - MASK_W / MASK_H) < 0.02;
  const mask = useMask ? decodeMask() : null;

  padC = Math.max(0, Math.ceil(offsetX / stepX) + 1);
  padR = Math.max(0, Math.ceil(offsetY / stepY) + 1);
  wCols = cols + 2 * padC;
  const total = wCols * (rows + 2 * padR);

  CX = new Float32Array(total);
  CY = new Float32Array(total);
  CHI = new Uint8Array(total);
  AL = new Uint8Array(total);
  RT = new Float32Array(total);
  cellAt = new Int32Array(total).fill(-1);

  const colDrip = new Float32Array(cols);
  for (let c = 0; c < cols; c++) {
    colDrip[c] = Math.sin(c * 0.16) * 0.05 + Math.cos(c * 0.41) * 0.03 + (hash(c) - 0.5) * 0.08;
  }

  let n = 0;
  for (let r = 0; r < rows; r++) {
    const ny = (r + 0.5) / rows;
    for (let c = 0; c < cols; c++) {
      const nx = (c + 0.5) / cols;
      const k = (r + padR) * wCols + (c + padC);
      const x = offsetX + (c + 0.5) * stepX;
      const y = offsetY + (r + 0.5) * stepY;
      const idx = r * cols + c;

      let sd;
      if (mask) sd = sampleMask(mask, nx, ny);
      else { const d = Math.hypot((nx - 0.5) / 0.42, (ny - 0.5) / 0.55); sd = (1 - d) * 90; }

      const m = smooth(-3, 7, sd);
      if (m <= 0.01) continue;

      const fd = Math.hypot((nx - FACE.x) / 0.21, (ny - FACE.y) / 0.15);
      const fw = Math.exp(-fd * fd * 0.85);
      const base = g[idx];

      // Uniform, high-contrast tone curve across all screen sizes
      let vs = base < 0.58
        ? Math.pow(clamp((base - 0.025) / 0.555), 0.84) * 0.88
        : 0.80 + 0.20 * clamp((base - 0.58) / 0.32);

      // Hair strand definition strictly inside tightened head mask
      const hd = Math.hypot((nx - 0.456) / 0.23, (ny - 0.33) / 0.22);
      const hw = (1 - smooth(0.42, 0.90, hd)) * smooth(0.45, 0.90, m);
      vs = Math.max(vs, 0.40 * hw * smooth(0.015, 0.11, base));
      vs += 0.05 * fw * smooth(0.16, 0.52, base);
      vs += (base - fine[idx]) * (1.45 + 0.55 * fw + 0.95 * hw);
      vs += (base - broad[idx]) * 0.18;
      vs = clamp(vs) * smooth(1.0, 0.88, ny) * m;

      if (vs < 0.045) continue;

      const ci = Math.min(NR - 1, Math.max(1, Math.round(Math.pow(vs, 0.98) * (NR - 1))));
      const hb = Math.hypot((nx - 0.46) * 0.7, (ny - 0.20) * 1.0);
      const alpha = 0.80 + 0.20 * smooth(0.05, 0.45, vs);

      CX[n] = x;
      CY[n] = y;
      CHI[n] = ci;
      AL[n] = Math.round(clamp((alpha - 0.20) / 0.80) * (LV - 1));
      RT[n] = Math.min(1.15, ny * 0.78 + hb * 0.22 + colDrip[c] + (hash(k) - 0.5) * 0.04);
      cellAt[k] = n;
      n++;
    }
  }
  N = n;
  OX = new Float32Array(N);
  OY = new Float32Array(N);
  VX = new Float32Array(N);
  VY = new Float32Array(N);
  FLAG = new Uint8Array(N);
  active = [];

  ZIN = clamp((W / (cols * stepX)) * 0.90, ZOOM_MIN, ZOOM_MAX);
  // Single high-resolution atlas used for BOTH zoomed-in and zoomed-out views
  // Eliminates brightness mismatch and cross-fade flicker across all screen sizes
  atlas = makeAtlas(Math.ceil(ZOOM_MAX * 1.25));
}

function makeAtlas(scale) {
  const A = dpr * scale;
  const tw = Math.max(4, Math.round(stepX * A));
  const th = Math.max(6, Math.round(stepY * A));
  const c = document.createElement('canvas');
  c.width = tw * NR;
  c.height = th * LV;
  const a = c.getContext('2d');
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  a.font = `700 ${(th * 1.02).toFixed(2)}px ${FONT_FAMILY}`;
  for (let l = 0; l < LV; l++) {
    const op = 0.62 + 0.38 * (l / (LV - 1));
    a.fillStyle = `rgba(255,255,255,${op.toFixed(3)})`;
    for (let k = 1; k < NR; k++) {
      a.fillText(RAMP[k], k * tw + tw / 2, l * th + th / 2 + th * 0.04);
    }
  }
  return { c, tw, th };
}

/* ---------- animation loop ---------- */
function render(ts) {
  if (startTime === null) startTime = ts;
  const elapsed = FREEZE !== null ? FREEZE : ts - startTime;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  if (!imgReady || !N || !atlas) {
    requestAnimationFrame(render);
    return;
  }

  const reveal = Math.min(1.3, (elapsed / REVEAL_MS) * 1.3);

  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  if (Math.abs(zTarget - zk) > 0.0004) zk += (zTarget - zk) * (1 - Math.exp(-ZOOM_RATE * dt));
  else zk = zTarget;

  const e = zk;
  const fx = offsetX + FACE.x * (cols * stepX);
  const fy = offsetY + FACE.y * (rows * stepY);
  const intro = 1 - Math.pow(1 - clamp(elapsed / 4200), 3);
  const z = lerp(1, ZIN, e) * (1 + PUSH_IN * (1 - intro) * e);
  const sx = lerp(fx, W * 0.5, e);
  const sy = lerp(fy, H * 0.47, e);

  // Smooth cursor velocity tracking (for directional silk-wave sway without creating a black circle)
  const prevX = mouse.x;
  const prevY = mouse.y;
  mouse.x += (mouse.tx - mouse.x) * 0.25;
  mouse.y += (mouse.ty - mouse.y) * 0.25;
  const instVx = clamp((mouse.x - prevX) / 18, -1.6, 1.6);
  const instVy = clamp((mouse.y - prevY) / 18, -1.6, 1.6);
  mouse.vx = mouse.vx * 0.82 + instVx * 0.18;
  mouse.vy = mouse.vy * 0.82 + instVy * 0.18;

  const lx = (mouse.x - sx) / z + fx;
  const ly = (mouse.y - sy) / z + fy;
  const screenR = CURSOR_R;
  const screenR2 = screenR * screenR;
  const worldR = screenR / z;

  if (mouse.inside && FLOW_STRENGTH > 0 && reveal >= 1.15) {
    const c0 = Math.max(-padC, Math.floor((lx - worldR - offsetX) / stepX));
    const c1 = Math.min(cols + padC - 1, Math.ceil((lx + worldR - offsetX) / stepX));
    const r0 = Math.max(-padR, Math.floor((ly - worldR - offsetY) / stepY));
    const r1 = Math.min(rows + padR - 1, Math.ceil((ly + worldR - offsetY) / stepY));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const i = cellAt[(r + padR) * wCols + (c + padC)];
        if (i >= 0 && !FLAG[i]) {
          FLAG[i] = 1;
          active.push(i);
        }
      }
    }
  }

  // Directional silk-wave spring physics: glyphs drift gently with cursor movement (zero radial hole)
  const nextActive = [];
  for (let k = 0; k < active.length; k++) {
    const i = active[k];
    const sdx = (CX[i] - lx) * z;
    const sdy = (CY[i] - ly) * z;
    const sd2 = sdx * sdx + sdy * sdy;
    let tx = 0, ty = 0;

    if (mouse.inside && sd2 < screenR2) {
      const d = Math.sqrt(sd2);
      const falloff = Math.pow(1 - d / screenR, 2);
      // Gentle tangential drag along cursor velocity + subtle breathing micro-wave
      const wave = Math.sin(elapsed * 0.008 + CY[i] * 0.15) * 0.22;
      tx = (mouse.vx * 1.4 + wave * 0.35) * falloff * stepY * FLOW_STRENGTH;
      ty = (mouse.vy * 1.4 + wave * 0.25) * falloff * stepY * FLOW_STRENGTH;
    }

    VX[i] += (tx - OX[i]) * 0.14;
    VY[i] += (ty - OY[i]) * 0.14;
    VX[i] *= 0.78;
    VY[i] *= 0.78;
    OX[i] += VX[i];
    OY[i] += VY[i];

    if (Math.abs(OX[i]) + Math.abs(OY[i]) + Math.abs(VX[i]) + Math.abs(VY[i]) > 0.015 || (mouse.inside && sd2 < screenR2)) {
      nextActive.push(i);
    } else {
      OX[i] = OY[i] = VX[i] = VY[i] = 0;
      FLAG[i] = 0;
    }
  }
  active = nextActive;

  // Unified single-pass draw: identical brightness and glyph clarity at every zoom level
  ctx.translate(sx, sy);
  ctx.scale(z, z);
  ctx.translate(-fx, -fy);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const tileW = atlas.tw;
  const tileH = atlas.th;
  const hw = stepX * 0.5;
  const hh = stepY * 0.5;
  const tick = (elapsed / 70) | 0;

  const vx0 = (0 - sx) / z + fx - stepX * 3;
  const vx1 = (W - sx) / z + fx + stepX * 3;
  const vy0 = (0 - sy) / z + fy - stepY * 3;
  const vy1 = (H - sy) / z + fy + stepY * 3;

  for (let i = 0; i < N; i++) {
    const x = CX[i];
    const y = CY[i];
    if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;

    const diff = reveal - RT[i];
    if (diff <= 0) continue;

    const appear = diff * 5 > 1 ? 1 : diff * 5;
    let ci = CHI[i];
    let l = AL[i];

    if (appear < 1) {
      ci = 1 + ((hash(i + tick * 7.13) * (NR - 1)) | 0) % (NR - 1);
      l = (l * appear) | 0;
    } else if (FLAG[i] && mouse.inside) {
      // Subtle character shimmer under cursor without altering brightness or creating a hole
      const sdx = (x - lx) * z;
      const sdy = (y - ly) * z;
      const sd2 = sdx * sdx + sdy * sdy;
      if (sd2 < screenR2) {
        const energy = (1 - Math.sqrt(sd2) / screenR) * (Math.hypot(mouse.vx, mouse.vy) + 0.15);
        if (energy > 0.25) {
          const jitter = ((hash(i + tick * 3.7) - 0.5) * 4 * energy) | 0;
          ci = clamp(ci + jitter, 1, NR - 1);
        }
      }
    }

    const dx = x - hw + OX[i];
    const dy = y - hh + OY[i] - (1 - appear) * 5;
    ctx.drawImage(atlas.c, ci * tileW, l * tileH, tileW, tileH, dx, dy, stepX, stepY);
  }

  requestAnimationFrame(render);
}

/* ---------- input ---------- */
function setPointer(x, y) {
  mouse.tx = x;
  mouse.ty = y;
  mouse.inside = true;
  if (mouse.x < -9000) {
    mouse.x = x;
    mouse.y = y;
  }
}

const hint = document.getElementById('hint');
function hideHint() { if (hint) hint.classList.add('hide'); }
if (hint) {
  hint.textContent = matchMedia('(pointer: coarse)').matches ? 'Pinch to zoom' : 'Scroll to zoom';
  setTimeout(hideHint, 7000);
}

addEventListener('mousemove', e => setPointer(e.clientX, e.clientY));
document.addEventListener('mouseleave', () => { mouse.inside = false; });

// Laptop: scroll or trackpad-pinch
addEventListener('wheel', e => {
  e.preventDefault();
  let d = e.deltaY;
  if (e.deltaMode === 1) d *= 16;
  else if (e.deltaMode === 2) d *= H;
  zTarget = clamp(zTarget - d * (e.ctrlKey ? 0.012 : 0.0016));
  hideHint();
}, { passive: false });

// Prevent iOS Safari native pinch gesture from hijacking page zoom
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
document.addEventListener('gestureend', e => e.preventDefault(), { passive: false });

// Phone: two-finger pinch to zoom, single-finger drag for silk-wave shimmer
let pinch = null;
const tdist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

canvas.addEventListener('touchstart', e => {
  if (e.touches.length >= 2) {
    e.preventDefault();
    pinch = { d0: Math.max(10, tdist(e.touches)), z0: zTarget };
    mouse.inside = false;
    hideHint();
  } else if (e.touches.length === 1) {
    setPointer(e.touches[0].clientX, e.touches[0].clientY);
  }
}, { passive: false });

canvas.addEventListener('touchmove', e => {
  if (e.touches.length >= 2 && pinch) {
    e.preventDefault();
    const deltaRatio = (tdist(e.touches) / pinch.d0) - 1;
    zTarget = clamp(pinch.z0 + deltaRatio * 1.75);
  } else if (e.touches.length === 1 && !pinch) {
    setPointer(e.touches[0].clientX, e.touches[0].clientY);
  }
}, { passive: false });

canvas.addEventListener('touchend', e => {
  if (e.touches.length < 2) pinch = null;
  if (e.touches.length === 1) setPointer(e.touches[0].clientX, e.touches[0].clientY);
  if (e.touches.length === 0) mouse.inside = false;
});
canvas.addEventListener('touchcancel', () => { pinch = null; mouse.inside = false; });

// Keyboard zoom controls
addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') zTarget = clamp(zTarget + 0.25);
  if (e.key === '-' || e.key === '_' || e.key === 'ArrowDown') zTarget = clamp(zTarget - 0.25);
});

/* ---------- start ---------- */
img.onload = () => { imgReady = true; resize(); requestAnimationFrame(render); };
img.onerror = () => {
  resize();
  ctx.fillStyle = '#fff';
  ctx.font = '16px ' + FONT_FAMILY;
  ctx.textAlign = 'center';
  ctx.fillText('Could not load ' + IMAGE_SRC + ' - check the file name and run with Live Server.', W / 2, H / 2);
};
img.src = IMAGE_SRC;
resize();