import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { UserGroupServiceProxy, GetListUserGroupInput, UpdateUserGroupInput, CreateUserGroupInput, GetDetailUserMember, UserGroupMemberDetail, CreateOrUpdateUserGroupMemberInput, UserGroupDetailOutput, GetListUserGroupOutput, MemberDetail } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-edit-user-groups-modal',
  templateUrl: './edit-user-groups-modal.component.html',
  styleUrls: ['./edit-user-groups-modal.component.css']
})
export class EditUserGroupsModalComponent extends AppComponentBase implements OnInit {

    itemList: UserGroupMemberDetail[] = [];
    userObj = new GetDetailUserMember();
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editUserGroupModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: string;
    phoneNumberError: boolean = true;
    textPlaceholder: string = this.l("SelectParentClass");
    isSubmitted: boolean = false;
    model: UserGroupDetailOutput;
    modelEdit: UpdateUserGroupInput;
    loading: boolean;
    disableLocation: boolean;
    constructor(
        injector: Injector,
        private _userGroupService: UserGroupServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateUserGroupInput();
        this.model = new UserGroupDetailOutput();
    }

    public show(id: string) {
        this.active = true;
        this.modelEdit.id = id;
        this._userGroupService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.disableLocation = result.locationId ? true : false;
            });
        this.modal.show();
    }

    public onShown(): void {
        // $(this.nameInput.nativeElement).focus();
    }
    selectedMember(params) {
        this.userObj = params.obj instanceof Object ? params.obj : null;
    }
    addMember() {
        if (this.userObj && !this.userObj.userName) return;
        let checkExisting = this.checkIfExist(this.model.userGroupMemberDetails, "memberId", this.userObj.id);
        if (checkExisting.bool == true) return;
        let obj = UserGroupMemberDetail.fromJS({
            id: null,
            memberId: this.userObj.id,
            member: this.userObj
        });
        this.model.userGroupMemberDetails.push(obj);
    }
    deleteAllItem() {
        this.model.userGroupMemberDetails = [];
    }
    deleteItem(index: number) {
        this.model.userGroupMemberDetails.splice(index, 1);
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.userGroupMember = this.model.userGroupMemberDetails.map(x => {
            let obj = CreateOrUpdateUserGroupMemberInput.fromJS({
                memberId: x.memberId,
                id: x.id
            });
            return obj;
        });
        this.modelEdit.name = this.model.name;
        this.modelEdit.id = this.model.id;
        this._userGroupService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new UserGroupDetailOutput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }
}
