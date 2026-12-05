/* Common session engine; no personal data or network requests. */
(function(w){
'use strict';
function Session(total){this.total=total||10;this.reset();}
Session.prototype.reset=function(){this.items=[];this.started=Date.now();this.finished=null;};
Session.prototype.record=function(question,given,expected,firstCorrect){if(this.items.length>=this.total)return;this.items.push({question:question,given:given,expected:expected,correct:!!firstCorrect});if(this.items.length===this.total)this.finished=Date.now();};
Session.prototype.score=function(){return this.items.filter(function(x){return x.correct;}).length;};
Session.prototype.elapsed=function(){return Math.floor(((this.finished||Date.now())-this.started)/1000);};
Session.prototype.done=function(){return this.items.length>=this.total;};
w.BlejaSession=Session;
})(window);
