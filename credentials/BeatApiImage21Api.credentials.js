'use strict';
class BeatApiImage21Api {
  constructor() {
    this.name = 'beatApiImage21Api';
    this.displayName = 'BeatAPI Image 2.1';
    this.properties = [
      { displayName:'API Key',name:'apiKey',type:'string',typeOptions:{password:true},default:'',required:true },
    ];
  }
}
module.exports = { BeatApiImage21Api };
