import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ChartAccountComboComponent, ChartAccountCombo } from './../../shared/chart-account-combo.component';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import {
    GeneralJournalServiceProxy, JournalDetailOutput, UpdateJournalInputStatus,
    UpdateJournalInput, JournalItemDetailOutput, CreateOrUpdateJournalItemInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {

    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    loading: boolean;
    saving: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    model: JournalDetailOutput;
    modelEdit: UpdateJournalInput;
    status: string;
    itemObj: any;
    unit: number = 1;
    index: number;
    date: Date = new Date();
    lockDate: Date = new Date();
    accountIdItem: string;
    country: any;
    itemSubObj: any;
    locationId: number;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];

    oldJournalNo: string;
    isConfirm: boolean = false;
    isValidate : boolean = false;
    constructor(injector: Injector, 
        private _generalJournalService: GeneralJournalServiceProxy, 
        private _route: ActivatedRoute, 
        private _lockService: LockServiceProxy,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("EditNewJournal") + this.corarlApp);
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [15];
        this.getLockTransaction();     
    }

    updateStatus(status) {
        this.model.status = status;
    }

    locationChange(id) {
        this.locationId = id;
    }
    private initVariable() {
        this.modelEdit = new UpdateJournalInput();
        this.model = new JournalDetailOutput();
        this.model.journalItems = [];
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.credit = 0;
        this.model.debit = 0;

        this.loading = true;
        this.model = new JournalDetailOutput();
        let id = this._route.snapshot.params['id'];
        this._generalJournalService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.oldJournalNo = result.journalNo;
                this.status = result.status == 2 ? this.l("Publish") : this.l("Draft");
                this.date = this.toLocalDate(this.model.date);
                this.lockDate = this.toLocalDate(this.model.date);
                this.locationData = [
                    new LocationCustomDto({
                        value: result.locationId,
                        label: result.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                this.locationId = this.model.locationId;
            });
    }

    chartAccountChange(params: any, index: number) {
        console.log(params);
        this.model.journalItems[index].accountId = params.value;
    }

    updateChartAcc(params) {
        if (!params) return;
        this.chartOfAccountObj = {
            accountCode: params.accountCode,
            accountName: params.accountName,
            id: params.id,
            item: params
        };
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.id = this.model.id;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.journalNo = this.model.journalNo;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.status = this.model.status == 1 ? UpdateJournalInputStatus._1 : UpdateJournalInputStatus._2;
        this.modelEdit.debit = this.model.debit;
        this.modelEdit.credit = this.model.credit;
        this.modelEdit.journalItems = this.model.journalItems.map(x => {
            let res = {
                id: x.id,
                accountId: x.accountId,
                description: x.description,
                debit: x.debit,
                credit: x.credit
            };
            return CreateOrUpdateJournalItemInput.fromJS(res);
        });
        this._generalJournalService.update(this.modelEdit)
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
            description: "",
            debit: 0,
            credit: 0,
            account: this.itemObj
        });

        if (this.model.journalItems.length == 0) {//verify first array if empty push then check condition later for add existing account id
            this.model.journalItems.push(obj);
            this.accountIdItem = "";
            return;
        }
        let existing = this.checkIfExist(this.model.journalItems, "accountId", this.itemObj.id);
        if (!existing.bool) {
            this.model.journalItems.push(obj);
            this.accountIdItem = "";
            this.calculateTotalItem();
        }

        this.chartOfAccount.clearSelected();
    }

    deleteItem(index: number) {
        this.model.journalItems.splice(index, 1);
        this.calculateTotalItem();
    }
    /** End Functionality for item setting **/

    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    calculateTotalItem() {
        this.model.debit = 0;
        this.model.credit = 0;
        for (let i of this.model.journalItems) {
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

    confirmPassword(form: NgForm, bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        this.confirm(this.modelEdit);
        if (form.valid && this.model.journalItems.length > 0) {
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
                let olddays = oldDate.diff(lockDate,"days");                

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.oldJournalNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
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
       
        if (form.valid && this.model.journalItems.length > 0) {
            this.confirm(this.model);
            if(this.isValidate == false ){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    private reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
        this.initVariable();
    }

    journalSelected($event) {
        this.status = $event;
    }

}
