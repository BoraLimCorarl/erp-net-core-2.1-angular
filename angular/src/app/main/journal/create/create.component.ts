import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ChartAccountComboComponent, ChartAccountCombo } from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import { GeneralJournalServiceProxy, CreateJournalInput, CreateOrUpdateJournalItemInput, JournalItemDetailOutput, GetListLockOutput, GetListFindLockInput, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {

    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    status: string = this.l("Publish");
    model: CreateJournalInput;
    itemObj: any;
    unit: number = 1;
    index: number;
    date: Date = new Date();
    accountIdItem: string;
    chartOfAccountObj: ChartAccountCombo;
    country: any;
    itemSubObj: any;
    locationId: number;
    checkJournalList: boolean = false;
    journalItems: JournalItemDetailOutput[] = [];

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    constructor(injector: Injector,
        private _generalJournalService: GeneralJournalServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title)
    {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewJournal") + this.corarlApp);
    }

    updateStatus(status) {
        this.model.status = status;
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [15];
        this.getLockTransaction();     
    }

    journalSelected($event) {
        this.status = $event;
    }

    locationChange(id)
    {
        this.locationId = id;
    }

    private initVariable() {
        this.model = new CreateJournalInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.journalItems = [];
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.credit = 0;
        this.model.debit = 0;
        this.model.status = 2;
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.date = moment(this.toUTCDate(this.date));
        this.model.journalItems = this.journalItems.map(x => {
            let result = CreateOrUpdateJournalItemInput.fromJS({
                id: null,
                accountId: x.accountId,
                description: x.description,
                debit: x.debit,
                credit: x.credit
            });
            return result;
        });
        this.model.locationId = this.locationId;
        this._generalJournalService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }


    /** Start Functionality for purchase order item setting **/
    addItem() {
        if (!this.itemObj) return;
        let obj = JournalItemDetailOutput.fromJS({
            id: null,
            accountId: this.itemObj.id,
            account: this.itemObj,
            description: "",
            debit: 0,
            credit: 0
        });
        this.accountIdItem = "";

        this.journalItems.push(obj);
        this.calculateTotalItem();
        this.chartOfAccount.clearSelected();
        this.itemObj = null;
    }

    deleteItem(index: number) {
        this.journalItems.splice(index, 1);
        this.calculateTotalItem();
    }


    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    private calculateTotalItem() {
        this.model.debit = 0;
        this.model.credit = 0;
        for (let i of this.journalItems) {
            this.model.debit += i.debit ? i.debit : 0;
            this.model.credit += i.credit ? i.credit : 0;
        }
        this.model.debit = this.trimRoundValue(this.model.debit);
        this.model.credit = this.trimRoundValue(this.model.credit);
    }
    
    // Functionality for get account object when select from add new 
    getSelectedItemChange(params) {
        this.itemObj = params ? (params.item ? params.item : params) : "";
    }
    
    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        this.checkJournalList = this.checkIsNotNullAccountList();
        if (form.valid && this.journalItems.length > 0 && !this.checkJournalList) {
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
                        s.locationId == this.locationId &&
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
       
        this.checkJournalList = this.checkIsNotNullAccountList();
        if (form.valid && this.journalItems.length > 0 && !this.checkJournalList) {
            this.confirm(this.model);
            if(this.isValidate == false ){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
        this.initVariable();
    }

    private checkIsNotNullAccountList(): boolean {
        let bool = false;
        for (let x of this.journalItems) {
            if (x.credit == null || x.credit != 0 || x.debit == null || x.debit != 0 ){
                bool = false;
            } else {
                bool = true;
                return bool;
            }
        }
        return bool;
    }
}
