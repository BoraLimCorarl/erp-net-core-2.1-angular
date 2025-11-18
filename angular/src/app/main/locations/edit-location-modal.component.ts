import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import {
    LocationServiceProxy, CreateLocationInput, UpdateLocationInput, LocationDetailOutput,
    UpdateLocationInputMember, LocationUserItems
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editLocationModal',
    templateUrl: './edit-location-modal.component.html',
    styleUrls: ['./locations.component.css']
})
export class EditLocationModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectParentLocation");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editLocationModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: LocationDetailOutput;
    modelEdit: UpdateLocationInput;
    loading: boolean;
    readOnly: boolean;
    title: string;
    groupMember: any;
    userMember: any;
    constructor(
        injector: Injector,
        private _locationService: LocationServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateLocationInput();
        this.model = new LocationDetailOutput();
    }

    public show(params: any, readOnly: boolean = false) {
        this.active = true;
        this.id = params.id;
        this.readOnly = readOnly;
        this.title = readOnly == false ? this.l("EditLocation") : this.l("ViewLocation");
        this.getDetail();
        //this.model.locationName = params.locationName;
        //this.model.locationParent = params.locationParent;
        //this.model.parentLocationId = params.parentLocation ? params.parentLocation.id.toString() : null;
        this.modal.show();
    }

    public selectedMember(params) {
        this.groupMember = params;
        this.userMember = params.value;
    }

    public addUserGroups() {
        if (this.groupMember) {
            let checkExist = this.checkIfExist(this.model.locationUserItems, "groupId", this.groupMember.value);
            if (!checkExist.bool) {
                this.model.locationUserItems.push(new LocationUserItems({
                    id: null,
                    userId: this.groupMember.value,
                    userName: this.groupMember.label
                }));
            }
        }
        this.userMember = undefined;
        this.groupMember = null;
    }

    public removeUserGroup(index: number) {
        this.model.locationUserItems.splice(index, 1);
    }

    public deleteAllUserGroups() {
        this.model.locationUserItems = [];
    }


    private getDetail() {
        this.loading = true;
        this._locationService.getDetail(this.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
        });
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.phoneNumber = this.model.phoneNumber;
        this.modelEdit.locationParent = this.model.locationParent;
        this.modelEdit.parentLocationId = this.model.locationParent ? this.model.parentLocationId : null;
        this.modelEdit.locationName = this.model.locationName;
        this.modelEdit.member = this.model.member == 1 ? UpdateLocationInputMember._1 : UpdateLocationInputMember._2;
        this.modelEdit.locationUserItems = this.model.locationUserItems;
        this.modelEdit.id = this.id;
        this._locationService.update(this.modelEdit)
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
        this.model = new LocationDetailOutput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
