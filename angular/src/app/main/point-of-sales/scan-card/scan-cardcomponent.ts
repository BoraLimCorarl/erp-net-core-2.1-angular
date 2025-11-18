import { Component, Injector, ViewChild, OnInit, Output, EventEmitter, ElementRef, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CustomerSummaryDetailOutput, CardServiceProxy, } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ModalDirective } from 'ngx-bootstrap';
import { CustomerComboComponent } from '../../shared/customer-combo.component';

@Component({
    selector: 'scan-card',
    templateUrl: './scan-card.component.html',
    styleUrls: ['./scan-card.component.css'],
    animations: [appModuleAnimation()]
})

export class ScanCardComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('scanCardHereModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    sidebar: number;
    posCurrency: string;
    customerObj: CustomerSummaryDetailOutput;
    customerId: number;
    loading : boolean;
    cardData: string ="" ;
    cardValue: string="";
    inputField : HTMLElement;
    @ViewChild('scanCard') selectCustomerCombo: CustomerComboComponent;
    constructor(injector: Injector,  private _cardService : CardServiceProxy,) {
        super(injector);
    }

    ngOnInit() {
        this.loading = true;
        this.initCard();
        this.customerObj = new CustomerSummaryDetailOutput();      
    }
    public show() {
        this.active = true; 
        this.cardData = '';
        this.cardValue = '';
        this.modal.show();
      
    }
   
    public onShown(): void {
        if(this.inputField){
         this.inputField .focus();
         this.loading = false;
        }   
            
    }

    close(): void {
        this.customerId = null;
        this.active = false;
        this.cardData = '';
        this.cardValue = '';
        this.customerObj = new CustomerSummaryDetailOutput();  
        this.modal.hide();
    }

    onSubmit() {       
            this.modalSave.emit(this.customerObj);
            this.close();      
    }   
    handleInput(event: KeyboardEvent) {
        let key = event.key;   
       if (/^[0-9a-zA-Z]$/.test(key) || key === 'Enter') {
          if (key !== 'Enter') {
            this.cardData += key; 
            
          } else {
            this.cardValue = this.cardData;
            this.getCustomerByCardId(this.cardValue);
            this.cardData = '';
         
         
          }
        } else {     
          this.cardData = '';
          this.cardValue = '';
          event.preventDefault();
        }
      }     
      initCard(){    
                this.inputField = document.getElementById('cardInput');
            if  (this.inputField ){
                this.inputField .addEventListener('keydown', (event) => this.handleInput(event));
                this.inputField .focus();
            }     
    }
    getCustomerByCardId(param :string) {      
        this.customerObj = new CustomerSummaryDetailOutput();
        this._cardService.getCustomerIdByCardId(param).subscribe((result) => {
            if(result != null){  

                this.customerObj.id = String(result.customerId);
                this.customerObj.accountId = result.accountId;
                this.customerObj.customerName = result.customerName;
                this.customerObj.customerCode = result.customerCode;
                this.customerObj.isWalkIn = result.isWalkIn;
                this.customerObj.customerTypeId = result.customerTypeId;                                       
            }                               
        });
    }
}

