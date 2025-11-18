import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import {
    CreateDepositInput, CreateOrUpdateDepositItemInput, DepositServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { PartnerComboComponent } from '@app/main/shared/partner-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';

@Component({
    selector: 'app-create-deposit',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateDepositComponent extends AppComponentBase implements OnInit {

    @ViewChild('partnerCombo') partnerCombo: PartnerComboComponent;
    loadingItemInfo = false;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    saving: boolean = false;
    errorList = [];
    date: Date;
    chartOfAccountObj: ChartAccountCombo;
    classId: string;
    status: string;
    qty: number = 1;
    model: CreateDepositInput;
    errorBalanceQtyList: CheckBalanceQty[] = [];
    loadingOrder: boolean = false;
    account: any;
    accountId: any;
    locationId: string;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    depositTo: any;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    constructor(injector: Injector,
        private _depositService: DepositServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewItemIssueOther") + this.corarlApp);
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [13];
        this.getLockTransaction();  
    }

    updateStatus(status) {
        this.model.status = status;
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        this.checkListError();
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && requireReference
            && this.model.bankAccountId
            && this.model.items.length > 0 
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }    
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == Number(this.locationId) &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
                    this.confirmPasswordModal.show(checks);

                    this.isValidate = true;
                    return;
                }else{this.isValidate = false;}
            }
        }            
    }
   
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                   
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    locationChange(id) {
        this.locationId = id;
        this.model.receiveFromVendorId = undefined;
        this.partnerCombo.filterPartner("");
    }

    getPartnerChange(params) {        
        if (params && params.obj) {
            this.depositTo = params.value;
            if (params.obj.partnerType == 1) {
                this.model.receiveFromVendorId = params.obj.id;
                this.model.receiveFromCustomerId = null;
            } else {
                this.model.receiveFromCustomerId = params.obj.id;
                this.model.receiveFromVendorId = null;            
            }
        } else {
            this.depositTo = null;
            this.model.receiveFromCustomerId = null;
            this.model.receiveFromVendorId = null;            
        }
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 14; 
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model = new CreateDepositInput();
        this.model.items = new Array<CreateOrUpdateDepositItemInput>();
        this.model.total = 0;
        this.model.status = 2;
        this.model.reference = "";
        this.status = this.l("Publish");
        this.date = new Date();
        this.qty = 1;
        this.classId = String(this.appSession.tenant.classId);

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = String(this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? String(this.appSession.tenant.locationId) : undefined;
        }
    }

    getAccountId(id: string) {
        this.model.bankAccountId = id;
    }

    getAccountInfoId(params) {
        this.accountId = params;
    }

    clearItem() {
        if (this.model.items.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.items = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.items = [];
            this.clearSelected();
        }
    }

    clearSelected() {
        this.model.total = 0;
    }

    selectedAccount(params) {
        this.account = params;
    }

    addItem() {
        let acc = this.account ? this.account.item : null;
        if (!acc) return;
        let obj = CreateOrUpdateDepositItemInput.fromJS({
            id:null,
            accountId: acc.id,
            description: "",
            account: acc,
            qty: this.qty,
            unitCost: 1,
            total: this.qty
        });
        this.model.items.push(obj);
        this.calculateTotalItem();
        this.accountId = null;
    }

    deleteItem(index: number) {
        this.model.items.splice(index, 1);
        this.calculateTotalItem();
    }

    deleteAllItem() {
        this.model.items = [];
        this.model.total = 0;
    }

    private calculateTotalItem() {
        this.model.total = 0;
        for (let i of this.model.items) {
            let subTotal = i.qty * i.unitCost;
            i.total = subTotal;
            this.model.total += i.total;
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.classId = Number(this.classId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.locationId = Number(this.locationId);
        this.model.date = moment(this.toUTCDate(this.date));
        
        this._depositService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.checkListError();
       
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && requireReference
            && this.model.bankAccountId
            && this.model.items.length > 0 
        ) {
            this.confirm(this.model);
            if(this.isValidate == false){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    checkListError() {
        this.errorList = [];
        for (let i of this.model.items) {
            if (!i.qty) {
                this.errorList.push(i.account.accountCode + " - " + i.account.accountName);
            }
        }
    }

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.clearSelected();
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

}

export class CheckBalanceQty {
    qtyOnHand: number;
    qty: number;
    itemName: string;
}
