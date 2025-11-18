import { Injectable } from '@angular/core';

@Injectable()
export class NfcService {
  constructor() { }

  async startNfcScan(onNfcRead: (message: any) => void): Promise<void> {
    if ('NDEFReader' in window) {
      try {
        const reader = new (window as any).NDEFReader();
        await reader.scan();
        console.log('NFC scan started.');

        reader.onreading = (event: any) => {
          console.log('NFC tag detected!');
          onNfcRead(event.message);
        };

      } catch (error) {
        console.error('Error starting NFC scan:', error);
      }
    } else {
      console.warn('Web NFC is not supported by this browser.');
    }
  }
  async writeNfc(message: string): Promise<void> {
    if ('NDEFReader' in window) {
      try {
        const writer = new (window as any).NDEFReader();
        await writer.write({
          records: [{ recordType: 'text', data: message }]
        });
        console.log('Message written to NFC tag.');
      } catch (error) {
        console.error('Error writing NFC tag:', error);
      }
    } else {
      console.warn('Web NFC is not supported by this browser.');
    }
  }

   isSupportedChromeVersion(): boolean {
    const userAgent = navigator.userAgent;
    const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
  
    if (chromeMatch && chromeMatch[1]) {
      const chromeVersion = parseInt(chromeMatch[1], 10);
      return chromeVersion >= 89;
    }
  
    return false;
  }
  
}