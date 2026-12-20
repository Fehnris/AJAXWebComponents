function InteractiveTextBox(textBoxID, autoCompleteContainerID, options) {
	this.optionDefaults = { 'defaultValue' : "Search For...", 'noErrorClass' : "dropDownItemContainer", 'errorClass' : "dropDownItemContainerError",
						    'dataSource' : "ARRAY", 'dataArray' : null, 'AMCREF' : null, 'AMCAPI' : null, 'searchDelay' : 350, 'AJAXURL' : "",
						    'AJAXFetchMethod' : "GET" };
	this.properties = { 'textBoxID' : textBoxID, 'autoCompleteContainerID' : autoCompleteContainerID };
	var that = this;
	//alert(alertProperties(options));
	initialiseOptions(options);
	//alert(alertProperties(this.properties));
	
	document.getElementById(that.properties['textBoxID']).value = this.properties["defaultValue"];
	addEvents();
	
	function addEvents() {
		let tb = document.getElementById(that.properties['textBoxID']);
		let ac = document.getElementById(that.properties['autoCompleteContainerID']);
		tb.onfocus = function() {
			if(this.value == that.properties['defaultValue']) {
				this.value = "";
			}
		};
		tb.onblur = function() {
			if(this.value == "") {
				this.value = that.properties['defaultValue'];
				ac.classList.add('hidden');
			}
		};
		var timer = null;
		tb.onkeyup = function() {
			if(this.value == "") {
				ac.innerHTML = "";
				return;
			}
			var strVal = this.value;
			if (timer) {
				clearTimeout(timer);
			}
			timer = setTimeout( function() {
				timer = null;
				if(that.properties["dataSource"] == "AJAX") {
					that.properties["AMCAPI"].call(that.properties["AMCREF"], { 'URL' : that.properties["AJAXURL"], 'QUERY' : strVal, 'METHOD' : that.properties["AJAXFetchMethod"] }, that.populateAutoComplete, that); // { 'URL' : that.properties["AJAXURL"], 'QUERY' : strVal }, this.populateAutoComplete
				}
				else if(that.properties["dataSource"] == "ARRAY") { that.getStringMatches(strVal); }
			}, that.properties["searchDelay"] );
		};
		tb = null;
	}
	
	this.getStringMatches = function(str) {
		var validItems = "";
		for(var c = 0; c < that.properties["dataArray"].length; c++) {
			if(that.properties["dataArray"][c].startsWith(str)) {
				validItems += that.properties["dataArray"][c] + "+";
			}
		}
		that.populateAutoComplete(validItems.slice(0, validItems.length - 1), "", str);
	}
	
	function alertProperties(obj) {
		var str = "";
		for(var prop in obj) {
			str += "[" + prop + "]:" + obj[prop] + "\n";
		}
		return str;
	}
	
	function initialiseOptions(options) {
		for(var prop in that.optionDefaults) {
			if(options.hasOwnProperty(prop)) { that.properties[prop] = options[prop]; }
			else { that.properties[prop] = that.optionDefaults[prop]; }
		}
	}
	
	this.populateAutoComplete = function(AJAX, valueSearched) {
		const tb = document.getElementById(this.properties['textBoxID']);
		const ac = document.getElementById(this.properties['autoCompleteContainerID']);
		var itemClass = this.properties['errorClass'];
		var itemArray;
		
		//alert(AJAX.ERROR[0].MESSAGE);
		valueSearched == "" ? itemArray = [] : itemArray = AJAX.DATA.VALUE.split("+");
		if(AJAX.ERRORS !== true) {
			if(itemArray.length == 1 && itemArray[0] == "") {
				itemArray[0] = "No Results Matching Searched Value ' " + valueSearched + " '";
				AJAX.ERRORS = true;
			}
			else {
				itemClass = this.properties['noErrorClass'];
			}
		}
		else {
			itemArray[0] = AJAX.CODE;
			AJAX.ERRORS = true;
		}
		ac.classList.add('hidden');
		ac.innerHTML = "";
		if(itemArray.length > 0) {
			for (var i = 0; i < itemArray.length; i++) {
				var menuItem = document.createElement("div");
				menuItem.setAttribute("id", ac.id + i);
				menuItem.setAttribute("class", itemClass);
				menuItem.innerHTML = itemArray[i];
				if(AJAX.ERRORS !== true) {
					menuItem.addEventListener("click", function() {
						tb.value = this.innerHTML;
						//document.getElementById(ac.id).style.display = 'none';
						ac.classList.add('hidden');
						ac.innerHTML = "";
					});
				}
				ac.appendChild(menuItem);
			}
			ac.classList.remove('hidden');
		}
	}
}