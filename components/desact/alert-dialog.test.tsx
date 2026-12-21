import { fireEvent, render, screen } from "@testing-library/react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

const scrim = () => {
  const overlay = document.querySelector("[data-slot='alert-dialog-overlay']");
  if (!overlay) throw new Error("no scrim");
  return overlay;
};

const Body = () => (
  <AlertDialogContent>
    <AlertDialogTitle>Delete the policy?</AlertDialogTitle>
    <AlertDialogDescription>It cannot be undone.</AlertDialogDescription>
    <AlertDialogCancel>Keep</AlertDialogCancel>
  </AlertDialogContent>
);

describe("AlertDialog — a click outside", () => {
  it("answers as Cancel does", () => {
    const onOpenChange = jest.fn();
    render(
      <AlertDialog open onOpenChange={onOpenChange}>
        <Body />
      </AlertDialog>,
    );
    fireEvent.click(scrim());
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes one opened by its own trigger", () => {
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <Body />
      </AlertDialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    fireEvent.click(scrim());
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});
