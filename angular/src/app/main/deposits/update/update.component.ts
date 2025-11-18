import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    DepositServiceProxy, DepositDetailOutput, UpdateDepositInput,
    UpdateDepositInputStatus, CreateOrUpdateDepositItemInput, VendorSummaryOutput, VendorSummaryDetailOutput, GetListPartnerOutPut, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { finalize } from 'rxjs/operators';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { PartnerComboComponent } from '@app/main/shared/partner-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';

@Component({
    selector: 'app-update-deposit',
    templateUrl: './update.component.html',
    styleUrls: ['./update.component.css'],
    animations: [appModuleAnimation()]
})
export class UpdateDepositComponent extends AppComponentBase implements OnInit {
    
    disableItem: boolean = false;
    @ViewChild('partnerCombo') partnerCombo: PartnerComboComponent;
    loadingItemInfo: boolean;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    locationId: number;
    saving: boolean = false;
    disabled: boolean = false;
    date: Date = new Date();
    lockDate: Date = new Date();
    classId: string;   
    loading: boolean = false;
    hide: boolean = false;
    index: number;
    circular: boolean = false;
    status: string;
    qty: number = 1;
    model: DepositDetailOutput;
    modelEdit: UpdateDepositInput;
    loadingOrder: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    account: any;
    accountId: any;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    depositTo: any;
    disableDisplayCombo: boolean;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    
    constructor(injector: Injector,
        private _depositService: DepositServiceProxy,
        private _route: ActivatedRoute,
        private _lockService: LockServiceProxy,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("UpdateDeposit") + this.corarlApp);
    }

    ngOnInit() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 14;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.modelEdit = new UpdateDepositInput();
        this.model = new DepositDetailOutput();
        this.model.total = 0;
        this.chartOfAccountObj = new ChartAccountCombo();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [13];
        this.getLockTransaction();  
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.model.depositItems.length > 0
            && requireReference) {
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
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.depositNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);

                    this.isValidate = true;
                    return;
                }
                else {
                    this.isValidate = false;
                }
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

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    locationChange(id) {
        this.locationId = id;
        this.model.receiveFromVendorId = undefined;
        this.partnerCombo.filterPartner("");
    }

    getAccountId(id: string) {
        this.model.bankAccountId = id;
    }

    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._depositService.getDetail(this.modelEdit.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.disableDisplayCombo = true;
            this.locationId = x.locationId;
            this.date = this.toLocalDate(x.date);
            this.lockDate = this.toLocalDate(x.date);
            this.locationData = [
                new LocationCustomDto({
                    value: x.locationId,
                    label: x.locationName
                })
            ];
            this.locationCombo.addLocation(this.locationData);
            this.chartOfAccountObj = {
                accountCode: x.bankAccount.accountCode,
                accountName: x.bankAccount.accountName,
                id: x.bankAccount.id,
                item: x.bankAccount
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.depositTo = x.receiveFromVendorId || x.receiveFromCustomerId;
            if (x.receiveFromVendor || x.receiveFromCustomer) {
                let partnerObj = new GetListPartnerOutPut({
                    id: x.receiveFromVendorId || x.receiveFromCustomerId,
                    partnerCode: x.receiveFromVendor ? x.receiveFromVendor.vendorCode : x.receiveFromCustomer.customerCode,
                    partnerName: x.receiveFromVendor ? x.receiveFromVendor.vendorName : x.receiveFromCustomer.customerName,
                    partnerType: x.receiveFromVendor ? 1 : 2
                });
                setTimeout(() => {
                    this.partnerCombo.addItem(partnerObj);
                }, 10);
            }
            this.classId = String(x.classId);
            this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
            this.modelEdit.status = x.statusCode == 2 ? UpdateDepositInputStatus._2 : UpdateDepositInputStatus._1;
            
        });
    }

    clearSelected() {
        this.disabled = false;
        this.model.depositItems = [];
        this.model.total = 0;
    }
    deleteAllItem() {
        this.model.depositItems = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
    }

    clearItem() {
        if (this.model.depositItems.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.depositItems = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.depositItems = [];
            this.clearSelected();
        }
    }

    addItem() {
        let acc = this.account ? this.account.item : null;
        if (!acc) return;
        let obj = CreateOrUpdateDepositItemInput.fromJS({
            id: null,
            accountId: acc.id,
            description: "",
            account: acc,
            qty: this.qty,
            unitCost: 1,
            total: this.qty
        });
        this.model.depositItems.push(obj);
        this.calculateTotalItem();
        this.accountId = null;
    }

    getAccountInfoId(params) {
        this.accountId = params;
    }

    selectedAccount(params) {
        this.account = params;
    }

    deleteItem(index: number) {
        this.model.depositItems.splice(index, 1);
        this.calculateTotalItem();
    }

    private calculateTotalItem() {
        this.model.total = 0;
        for (let i of this.model.depositItems) {
            let subTotal = i.qty * i.unitCost;
            i.total = subTotal;
            this.model.total += i.total;
        }
    }

    private reset(form: NgForm) {
        form.reset();
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.total = this.model.total;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.receiveFromVendorId = this.model.receiveFromVendorId;
        this.modelEdit.receiveFromCustomerId = this.model.receiveFromCustomerId;
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.depositNo = this.model.depositNo;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.bankAccountId = this.model.bankAccountId;
        this.modelEdit.items = this.model.depositItems;
        this._depositService.update(this.modelEdit)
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
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.model.depositItems.length > 0
            && requireReference) {
            this.confirm(this.model);
            if(this.isValidate== false)
            {    
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

}
