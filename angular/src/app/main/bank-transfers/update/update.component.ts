import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';
import { NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BankTransferServiceProxy, GetDetailBankTransferOutput, UpdateBankTransferInput, UpdateBankTransferInputStatus, GetListFindLockInput, GetListLockOutput, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ChartAccountComboComponent, ChartAccountCombo } from '@app/main/shared/chart-account-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';

@Component({
    selector: 'app-update',
    templateUrl: './update.component.html',
    styleUrls: ['./update.component.css'],
    animations: [appModuleAnimation()]
})
export class UpdateBankTransferComponent extends AppComponentBase implements OnInit {
    saving: boolean;
    model: GetDetailBankTransferOutput;
    modelEdit: UpdateBankTransferInput;
    loading: boolean;
    status: string;
    date: Date = new Date();
    lockDate: Date = new Date();
    isSubmitted: boolean;
    transferFromClassId: string;
    transferToClassId: string;
    fromLocationId: number;
    toLocationId: number;
    @ViewChild('chartOfAccountTo') chartOfAccountTo: ChartAccountComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    chartOfAccountObj: ChartAccountCombo;
    chartOfToAccountObj: ChartAccountCombo;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('locationTo') locationToCombo: LocationComboComponent;
    locationToData: LocationCustomDto[] = [];

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    
    constructor(injector: Injector,
        private _route: ActivatedRoute,
        private _lockService: LockServiceProxy,
        private _bankTransferService: BankTransferServiceProxy,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("UpdateBankTransfer") + this.corarlApp);
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [14];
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
        if (form.valid && this.model.bankTransferFromAccountId
            && this.model.bankTransferToAccountId
            && this.transferFromClassId
            && this.transferToClassId
            && this.model.amount && requireReference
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
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.bankTransferNo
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

    fromLocationChange(id) {
        this.fromLocationId = id;
    }
    toLocationChange(id) {
        this.toLocationId = id;
    }
    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 13;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true; 
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.modelEdit = new UpdateBankTransferInput();
        this.model = new GetDetailBankTransferOutput();
        this.getDetail();
    }

    updateStatus(status) {
        this.model.status = status;
    }

    getDetail(): void {
        this.loading = true;
        let id = this._route.snapshot.params['id'];
        this.modelEdit.id = id;
        this._bankTransferService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.locationData = [
                    new LocationCustomDto({
                        value: result.fromLocationId,
                        label: result.fromLocationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                this.locationToData = [
                    new LocationCustomDto({
                        value: result.toLocationId,
                        label: result.toLocationName
                    })
                ];
                this.locationToCombo.addLocation(this.locationToData);

                this.fromLocationId = result.fromLocationId;
                this.toLocationId = result.toLocationId;
                this.date = this.toLocalDate(result.bankTransferDate);
                this.lockDate = this.toLocalDate(result.bankTransferDate);
                this.status = result.status == 2 ? this.l("Publish") : this.l("Draft");
                this.transferFromClassId = String(result.transferFromClassId);
                this.transferToClassId = String(result.transferToClassId);

                this.chartOfAccountObj = {
                    accountCode: result.bankTransferFromAccount.accountCode,
                    accountName: result.bankTransferFromAccount.accountName,
                    id: result.bankTransferFromAccount.id,
                    item: result.bankTransferFromAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                this.chartOfToAccountObj = {
                    accountCode: result.bankTransferToAccount.accountCode,
                    accountName: result.bankTransferToAccount.accountName,
                    id: result.bankTransferToAccount.id,
                    item: result.bankTransferToAccount
                };
                this.chartOfAccountTo.addAccount(this.chartOfToAccountObj);
            });
    }    

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.fromLocationId = Number(this.fromLocationId);
        this.modelEdit.toLocationId = Number(this.toLocationId);
        this.modelEdit.transferFromClassId = Number(this.transferFromClassId);
        this.modelEdit.transferToClassId = Number(this.transferToClassId);
        this.modelEdit.bankTransferFromAccountId = this.model.bankTransferFromAccountId;
        this.modelEdit.bankTransferToAccountId = this.model.bankTransferToAccountId;
        this.modelEdit.bankTransferDate = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.bankTransferNo = this.model.bankTransferNo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.amount = this.model.amount;
        this.modelEdit.status = this.model.status == 1 ? UpdateBankTransferInputStatus._1 : UpdateBankTransferInputStatus._2;
       
        this._bankTransferService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
    }

    getFromAccountId(id: string) {
        this.model.bankTransferFromAccountId = id;
    }

    getToAccountId(id: string) {
        this.model.bankTransferToAccountId = id;
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;      
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.model.bankTransferFromAccountId
            && this.model.bankTransferToAccountId
            && this.transferFromClassId
            && this.transferToClassId
            && this.model.amount && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false)
            {
                this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }


    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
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
